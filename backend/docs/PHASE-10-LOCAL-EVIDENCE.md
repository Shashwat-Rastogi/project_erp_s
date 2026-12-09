# Phase 10 — Local Staging-Readiness Evidence Bundle

**Date:** `2026-12-09`
**Environment:** Isolated local Docker Compose stack (`college_erp_val`, `docker-compose.prod.yml --profile monitoring`, synthetic seed data only, secrets redacted).

---

## 1. Test & Build Results
- **Backend Unit Tests (`npm test`):** `6/6` suites passed, `24/24` tests passed (`0` failures).
- **TypeScript Build (`npm run build`):** `nest build` exited `0`.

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
- **Performance Suite ([perf-suite.js](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp_s/backend/test/load/perf-suite.js)):**
  - `baseline` (8 concurrent, 5s): `cached_student_reads` `1802.6 req/s` (`p50: 3.79ms`, `p95: 8.42ms`, `p99: 16.19ms`, `0%` 5xx; `200: 100`, `429: 8916`); `transactional_attendance_writes` `711.5 req/s` (`p50: 1.94ms`, `p95: 5.34ms`, `p99: 18.44ms`, `0%` 5xx; `200: 100`, `429: 2035`).
  - `load` (25 concurrent, 10s, single-account throttle window already saturated from baseline): `cached_student_reads` `3693.8 req/s` (`p95: 11.75ms`, `0%` 5xx, `429: 36953`); `transactional_attendance_writes` `2055.6 req/s` (`p95: 5.04ms`, `0%` 5xx, `429: 6170`). *(Note: Multi-user test pools are required on staging for unthrottled `load`/`stress`/`spike`/`soak` throughput.)*
- **Backup & Restore:**
  - `pg_dump -U erp_user -Fc college_erp` (`70,404` bytes) followed by `pg_restore --clean --if-exists --no-owner` exited `0`; post-restore `SELECT COUNT(*) FROM "User"` = `5`.
- **Rolling Restart:**
  - Sequential `docker restart college_erp_val-backend-1` and `college_erp_val-backend-2` kept `http://frontend/api/health` returning `200`.

---

## 4. Remaining Items Requiring Remote Staging Host
- Push commits to `origin/main` and verify GitHub Actions CI + security scans.
- Configure external TLS termination, verify `trust proxy` hop count, inject staging secrets, run staging ZAP + multi-user `perf-suite.js` (`stress`/`spike`/`soak`), and record institutional acceptance sign-off.
