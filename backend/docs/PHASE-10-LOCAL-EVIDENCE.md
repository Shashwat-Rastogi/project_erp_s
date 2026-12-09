# Phase 10 — Local Staging-Readiness Evidence Bundle

**Date:** `2026-12-09`
**Environment:** Isolated local Docker Compose stack (`college_erp_val`, `docker-compose.prod.yml --profile monitoring`, synthetic seed data only, secrets redacted).

---

## 1. Test, Build & CI Results
- **Backend Unit Tests (`npm test`):** `6/6` suites passed, `24/24` tests passed (`0` failures).
- **Backend Security E2E (`npm run test:security`):** `1/1` suite passed, `9/9` tests passed (`erp.security.e2e-spec.ts`).
- **Frontend Lint & Build (`npm run lint && npm run build`):** `eslint .` exited `0`, `vite build` succeeded.
- **GitHub Actions (`d2bacc2` on `main`):**
  - **CI (`#6`):** Passed (`49s`) — Backend Build, Unit & Security E2E Tests + Frontend Lint & Production Build.
  - **Security Scans (`#6`):** Passed (`31s`) — Gitleaks Secret Scan + npm Dependency Audit + Trivy Filesystem & Config Scan.

---

## 2. Pre-Staging Verification (`Sections 1.1 – 1.4`)
- **1.1 Cross-Replica Session Continuity:**
  - `POST /api/auth/login` (`X-Forwarded-Proto: https`) → `200`, `Set-Cookie: erp.sid=...; HttpOnly; Secure; SameSite=Lax`.
  - Consecutive `GET /api/auth/me` and `GET /api/student/dashboard` across all 3 backend replica IPs (`172.18.0.9`, `172.18.0.10`, `172.18.0.8`) → `200`.
  - `POST /api/auth/logout` on replica 1 → `200`, followed by `GET /api/auth/me` → `401` on all 3 replicas.
- **1.2 Outbox Concurrency & Idempotency:**
  - Two concurrent `OutboxRelayService.relayPendingEvents(10)` calls using `FOR UPDATE SKIP LOCKED` dispatched `10` unique events (`cA: 0`, `cB: 10`, `0` duplicates).
  - Simulated crash-before-ACK retry remained idempotent (`PROCESSED`).
  - 5 relay failures transitioned the event to `FAILED` (`attempts: 5`).
- **1.3 Redis Outage Cache Consistency:**
  - During Redis stop: `/api/health` → `500`, `/api/student/dashboard` → `500` (fail closed).
  - After Redis start: `CacheService` logged `Flushed 2 cached key(s) matching erp:cache:* after Redis recovery`; `KEYS "erp:cache:*"` returned empty; `/api/health` → `200`.
- **1.4 Port Isolation:**
  - `postgres`, `pgbouncer`, `redis`, `backend-1..3`, `worker-1`, `prometheus` expose zero host ports (`grafana` bound to `127.0.0.1:3000` only).

---

## 3. Smoke, Performance, Backup/Restore & Rolling Restart Drills
- **Edge & Monitoring Smoke:**
  - `GET http://frontend/api/health` → `200 {"status":"ok","database":"up","redis":"up"}`
  - `GET http://frontend/api/metrics` → `403`
  - Prometheus target `http://backend:5000/api/metrics` → `up`
- **Multi-User Load Pool (`60` students + `20` faculty across `baseline`, `load`, `stress`, `spike`, `soak`):**
  - `baseline` (8 concurrent, 5s): reads `610.8 req/s` (`3058/3058` HTTP `200`, `p95: 19.75ms`, `0%` 5xx); writes `116.5 req/s` (`351/351` HTTP `200`, `p95: 21.09ms`, `0%` 5xx).
  - `load` (25 concurrent, 8s): reads `2648.5 req/s` (`2942` HTTP `200`, `18257` HTTP `429`, `p95: 25.84ms`, `0%` 5xx); writes `211.8 req/s` (`640/640` HTTP `200`, `p95: 40.22ms`, `0%` 5xx).
  - `stress` (60 concurrent, 8s): reads `4668.5 req/s` (`p95: 20.21ms`, `0%` 5xx, `429: 37377` after 60-user quota); writes `216.2 req/s` (`660/660` HTTP `200`, `p95: 204.03ms`, `0%` 5xx).
  - `spike` (80 concurrent, 5s): reads `4684.5 req/s` (`p95: 25.72ms`, `0%` 5xx, `429: 23511`); writes `1376.1 req/s` (`349` HTTP `200`, `3783` HTTP `429`, `p95: 33.89ms`, `0%` 5xx).
  - `soak` (15 concurrent, 15s): reads `3607.8 req/s` (`p95: 7.3ms`, `0%` 5xx, `429: 54136`); writes `1487 req/s` (`p95: 3.32ms`, `0%` 5xx, `429: 4462`). *(Note: Redis per-user 100 req/min rate limiting worked as designed; a longer 30–60 min staging soak with larger user pools is still recommended.)*
- **Backup & Restore:**
  - `pg_dump -U erp_user -Fc college_erp` (`70,404` bytes) followed by `pg_restore --clean --if-exists --no-owner` exited `0`; post-restore `SELECT COUNT(*) FROM "User"` = `5`.
- **Rolling Restart:**
  - Sequential `docker restart college_erp_val-backend-1` and `college_erp_val-backend-2` kept `http://frontend/api/health` returning `200`.

---

## 4. Remaining Items Requiring Remote Staging Host
- Push commits to `origin/main` and verify GitHub Actions CI + security scans.
- Configure external TLS termination, verify `trust proxy` hop count, inject staging secrets, run staging ZAP + multi-user `perf-suite.js` (`stress`/`spike`/`soak`), and record institutional acceptance sign-off.
