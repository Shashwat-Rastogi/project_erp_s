# Phase 15 — Backend Performance & Reliability Acceptance Report

**Date:** 2026-12-14  
**Target Stack:** Isolated Docker Compose (`college_erp_p15`, `docker-compose.prod.yml --profile monitoring`)  
**Topology:** Nginx (`frontend-1`) -> 3x NestJS API replicas (`backend-1..3`, `connection_limit=10` each) -> PgBouncer (`POOL_MODE=transaction`, `MAX_CLIENT_CONN=200`, `DEFAULT_POOL_SIZE=25`) -> PostgreSQL 16 + Redis 7 + dedicated BullMQ/Outbox Worker (`worker-1`, `connection_limit=5`) + Prometheus + Grafana  
**Load Generator:** `backend/test/load/perf-suite.js` (`PERF_WARMUP_MS=1500`, `PERF_STUDENT_COUNT=60`, `PERF_FACULTY_COUNT=20`, `admins=1`, total 81 authenticated sessions)

---

## 1. Executive Summary

- **Server Errors (`5xx`):** `0` across all Phase 15A–15D workloads (`baseline`, `load`, `stress`, `spike`, and `soak`).
- **Non-429 Client Errors (`4xx`):** `0` across all workloads.
- **Rate Limiting (`429`):** Properly separated from `5xx` failures and `2xx` successful throughput. Under sustained/high-concurrency runs from the 81-user pool, `IdentityThrottlerGuard` (`100 req/min` per authenticated `user:<userId>`) enforced `429` once per-minute user quotas were exhausted and recovered cleanly when the 60-second window rolled over.
- **Database & Redis Stability:** PostgreSQL active/idle connections stayed within PgBouncer's `DEFAULT_POOL_SIZE=25` (`1 active`, `25 idle`), Redis memory stayed flat (`4.01M` -> `4.12M` used, `4.28M` peak, `6` connected clients), and all `4,935` `OutboxEvent` rows drained to `PROCESSED`.
- **Failure Recovery (`15E`):** Redis outage failed closed (`500` on `/api/health` and `/api/student/dashboard`) and auto-recovered (`200`) with `CacheService` flushing cached `erp:cache:*` keys on reconnect; PgBouncer outage returned `503` on `/api/health` and recovered to `200`; Worker `SIGTERM` and `SIGKILL` recovered all in-flight and newly inserted `PENDING` outbox events to `PROCESSED`.

---

## 2. Phase 15A–15C: Baseline, Load, Stress & Spike Results

Each mode executed a `1500ms` warm-up window followed by the measurement window (`8000ms` for `baseline`/`spike`, `12000ms` for `load`/`stress`; `transactional_attendance_writes` capped at `5000ms` per profile).

| Mode (Concurrency) | Workload | Total Req | 200 OK | 429 Throttled | 5xx | Offered RPS | Successful RPS (2xx) | Throttled RPS (429) | Success p50 / p95 / p99 (ms) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| **Baseline** (`c=8`) | `cached_student_reads` | 4,028 | 4,028 | 0 | 0 | 502.8 | 502.8 | 0.0 | 15.15 / 23.25 / 28.41 |
| **Baseline** (`c=8`) | `transactional_attendance_writes` | 555 | 555 | 0 | 0 | 110.6 | 110.6 | 0.0 | 17.65 / 22.14 / 25.36 |
| **Baseline** (`c=8`) | `mixed_portal_workload` | 11,212 | 2,124 | 9,088 | 0 | 1,401.0 | 265.4 | 1,135.6 | 12.04 / 27.58 / 37.06 |
| **Load** (`c=25`) | `cached_student_reads` | 24,955 | 203 | 24,752 | 0 | 2,077.5 | 16.9 | 2,060.6 | 38.30 / 53.74 / 56.36 |
| **Load** (`c=25`) | `transactional_attendance_writes` | 961 | 961 | 0 | 0 | 191.5 | 191.5 | 0.0 | 30.04 / 42.99 / 53.58 |
| **Load** (`c=25`) | `mixed_portal_workload` | 28,612 | 0 | 28,612 | 0 | 2,382.5 | 0.0 | 2,382.5 | — (all 429; overall p95: 22.89) |
| **Stress** (`c=60`) | `cached_student_reads` | 26,260 | 0 | 26,260 | 0 | 2,182.7 | 0.0 | 2,182.7 | — (all 429; overall p95: 65.11) |
| **Stress** (`c=60`) | `transactional_attendance_writes` | 942 | 942 | 0 | 0 | 184.2 | 184.2 | 0.0 | 50.60 / 227.68 / 407.88 |
| **Stress** (`c=60`) | `mixed_portal_workload` | 18,623 | 3,822 | 14,801 | 0 | 1,547.5 | 317.6 | 1,229.9 | 60.26 / 134.61 / 157.47 |
| **Spike** (`c=80`) | `cached_student_reads` | 11,670 | 3,504 | 8,166 | 0 | 1,452.0 | 436.0 | 1,016.0 | 80.06 / 198.09 / 217.67 |
| **Spike** (`c=80`) | `transactional_attendance_writes` | 6,235 | 467 | 5,768 | 0 | 1,245.0 | 93.2 | 1,151.7 | 54.51 / 292.15 / 496.13 |
| **Spike** (`c=80`) | `mixed_portal_workload` | 20,079 | 0 | 20,079 | 0 | 2,491.7 | 0.0 | 2,491.7 | — (all 429; overall p95: 69.38) |

> **Note on sequential rate-limit carryover:** `PERF_MODE=all` ran `baseline` -> `load` -> `stress` -> `spike` back-to-back using the same 81-user session pool. Once a workload exhausted the `100 req/min` per-user quota, subsequent requests returned `429` until the 60s window reset (visible when `mixed_portal_workload` recovered `3,822` `200`s in `stress` and `cached_student_reads` recovered `3,504` `200`s in `spike`).

---

## 3. Phase 15D: Sustained Local Soak (`60s` per workload, `c=15`)

Redis keys were flushed prior to the soak run so all 81 sessions started with fresh rate-limit windows.

| Workload | Total Req | 200 OK | 429 Throttled | 5xx | Offered RPS | Successful RPS (2xx) | Throttled RPS (429) | Success p50 / p95 / p99 (ms) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| `cached_student_reads` | 123,708 | 5,386 | 118,322 | 0 | 2,061.5 | 89.8 | 1,971.7 | 22.51 / 36.64 / 47.41 |
| `transactional_attendance_writes` | 764 | 764 | 0 | 0 | 152.5 | 152.5 | 0.0 | 19.09 / 24.51 / 30.08 |
| `mixed_portal_workload` | 116,156 | 3,659 | 112,497 | 0 | 1,935.7 | 61.0 | 1,874.7 | 21.88 / 41.19 / 59.00 |

- **Total soak requests:** `240,628` (`9,809` `200 OK`, `230,819` `429`, `0` `5xx`, `0` other `4xx`).
- **Latency stability:** Successful read `p95` remained `36.64ms`–`41.19ms` and `p99` remained `47.41ms`–`59.00ms` over the sustained run.

---

## 4. Resource Telemetry Snapshots

| Metric | Post-15A..15C Snapshot | Post-15D Soak Snapshot |
| :--- | :--- | :--- |
| **PostgreSQL `pg_stat_activity`** | `1 active`, `25 idle` | `1 active`, `25 idle` |
| **Redis `used_memory_human`** | `4.01M` (peak `4.20M`) | `4.12M` (peak `4.28M`) |
| **Redis `connected_clients`** | `6` | `6` |
| **`backend-1` / `-2` / `-3` Mem** | `57.44 MiB` / `52.78 MiB` / `50.07 MiB` | `56.66 MiB` / `53.12 MiB` / `169.4 MiB` |
| **`worker-1` Mem** | `75.86 MiB` | `78.87 MiB` |
| **`pgbouncer-1` / `postgres-1` Mem** | `13.43 MiB` / `129 MiB` | `13.32 MiB` / `128.7 MiB` |
| **PgBouncer `SHOW POOLS`** | Restricted (`FATAL: not allowed` for `erp_user`) | Restricted (`FATAL: not allowed` for `erp_user`) |

---

## 5. Phase 15E: Failure Recovery Drills

| Drill | Action | Observed Behavior | Recovery Outcome |
| :--- | :--- | :--- | :--- |
| **Redis Outage & Recovery** | `docker stop college_erp_p15-redis-1` -> probe -> `docker start` | `/api/health` returned `500`; `/api/student/dashboard` returned `500` (fail-closed session/rate-limit store) | `/api/health` returned `200` (`database: up, redis: up`); `CacheService` logged `Flushed 1 cached key(s) matching erp:cache:* after Redis recovery` |
| **PgBouncer Outage & Recovery** | `docker stop college_erp_p15-pgbouncer-1` -> probe -> `docker start` | `/api/health` returned `503 ServiceUnavailableException` | `/api/health` returned `200` (`database: up, redis: up`) |
| **Worker `SIGTERM` & `SIGKILL` + Outbox** | `docker stop` + `docker kill -s SIGKILL` on `worker-1`; inserted `p15_drill_outbox_001` (`PENDING`) while worker was dead -> `docker start` | Prior snapshot had `PENDING: 380, DISPATCHED: 1, PROCESSED: 4553` | `p15_drill_outbox_001` transitioned to `PROCESSED` (`attempts: 0`); entire `OutboxEvent` table drained to `PROCESSED: 4935` (`0` `PENDING`, `0` `FAILED`) |

---

## 6. Documented Limitations & Operating Notes

1. **Local 60s Soak vs. Remote Staging Soak:** A 60-second-per-workload local soak (`240,628` total requests) was executed locally. A 30–60 minute sustained soak on remote staging (`Phase 16`) remains pending.
2. **Per-IP Login Rate Limit:** Unauthenticated `POST /api/auth/login` is capped at `100 req/min` per IP by `IdentityThrottlerGuard`. Single-origin load generators must keep `loginPool` size under `100` per minute (e.g., `60` students + `20` faculty + `1` admin = `81` logins) or distribute source IPs.
3. **PgBouncer Admin Console:** `SHOW POOLS` is disabled for the application role (`erp_user`), which is an expected least-privilege boundary; connection count (`25 idle` + `1 active`) was verified directly via PostgreSQL `pg_stat_activity`.
4. **Teardown Verified:** `college_erp_p15` containers and volumes were torn down via `docker compose -p college_erp_p15 -f docker-compose.prod.yml --profile monitoring down -v` after testing.
