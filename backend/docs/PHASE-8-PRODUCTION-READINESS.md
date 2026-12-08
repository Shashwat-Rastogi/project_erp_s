# Phase 8 — Production Readiness & Reliability Runbook

## 1. Production Container Architecture
Defined in [docker-compose.prod.yml](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp_s/docker-compose.prod.yml):
- **Internal Isolation (`erp_internal` bridge):** `postgres`, `redis`, and `backend` have **no public host ports** exposed; only `frontend` (`nginx:1.27-alpine`) exposes port `80` (intended behind a TLS-terminating reverse proxy/CDN in production).
- **Backend ([backend/Dockerfile](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp_s/backend/Dockerfile)):** Multi-stage `node:22-alpine` build, `npm prune --omit=dev`, runs as non-root `USER node`, runs `npx prisma migrate deploy` on boot, exposes `/api/health` Docker `HEALTHCHECK`, and enables `app.enableShutdownHooks()` + `trust proxy = 1` in [main.ts](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp_s/backend/src/main.ts) and [app.setup.ts](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp_s/backend/src/app.setup.ts).
- **Frontend ([frontend/Dockerfile](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp_s/frontend/Dockerfile) + [nginx.conf](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp_s/frontend/nginx.conf)):** Built on `nginx:alpine` with `apk upgrade --no-cache`, serves hashed Vite assets with `immutable` caching, proxies `/api/` to `http://backend:5000/api/` with `Cache-Control: no-store`, and enforces all Phase 7 security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `COOP`, `COEP`, `CORP`, `CSP`).
- **Built Image Trivy Scans:**
  - `project_erp_s-frontend:latest` (`alpine 3.24.4`): **0** HIGH/CRITICAL vulnerabilities.
  - `project_erp_s-backend:latest` (`alpine 3.25.0`): **0** Alpine OS vulnerabilities and **0** HIGH/CRITICAL vulnerabilities in `/app/node_modules` (`35` findings reported only inside `node:22-alpine`'s global `/usr/local/lib/node_modules/npm`).

## 2. Database Connection Pooling & Migrations
- `docker-compose.prod.yml` configures `DATABASE_URL` with `?schema=public&connection_limit=20&pool_timeout=10`.
- Production schema updates run strictly via `npx prisma migrate deploy` (never `migrate dev` or `db push`).

## 3. Backup, Restore & Disaster Recovery
- **Scripts:**
  - Windows: [backup-postgres.ps1](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp_s/backend/scripts/backup-postgres.ps1) and [restore-postgres.ps1](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp_s/backend/scripts/restore-postgres.ps1)
  - Linux/CI: [backup-postgres.sh](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp_s/backend/scripts/backup-postgres.sh) and [restore-postgres.sh](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp_s/backend/scripts/restore-postgres.sh)
- **Verified Backup:** Created `college_erp_20261208_170150.dump` (`29,914` bytes) from `college_erp_postgres` with `14`-day local retention pruning.
- **Target Objectives (Recommended):** Daily automated off-host encrypted backup replication (RPO `<= 24h`, or `<= 15m` with WAL archiving; RTO `<= 30m` via `restore-postgres`).

## 4. Redis Availability & Session Recovery
- Redis runs with `--appendonly yes` (AOF persistence) and `--requirepass` on the private `erp_internal` network.
- On Redis failure/restart, `/api/health` returns `503 Service Unavailable` (`redis: "down"`) and `AuthGuard` fails closed (`401`/`500`)—never bypassing authentication. AOF persistence restores active sessions automatically on restart; worst-case cold restart requires users to re-authenticate cleanly.

## 5. Load & Concurrency Smoke Test Baseline
Executed [smoke-load.js](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp_s/backend/test/load/smoke-load.js) (`npm run test:load`) against live authenticated `GET /api/student/dashboard`:
- **Concurrency:** `10` workers, `60` total requests
- **Duration:** `194.4 ms`
- **Throughput:** `308.7 req/s`
- **Latency:** `p50 = 23.49 ms`, `p95 = 67.19 ms`
- **Errors:** `0` (`60/60` HTTP `200 OK`)

## 6. Observability & Alerting Targets
- Structured JSON logs via `nestjs-pino` (with `req.headers.cookie` and `req.body.password` redacted).
- Recommended production alerts:
  - `/api/health` returning non-200 for > 30s
  - 5xx error rate > 1% over 5 minutes
  - Spike in `401`/`403` responses or `AUTH_LOGIN_FAILED` audit events (credential stuffing / probing)
  - PostgreSQL connection pool wait timeouts or Redis memory saturation
