# Phase 14 — Complete Workflow Regression Report

**Date:** `2026-12-14`  
**Commit Tested:** `fb96668` on `main`  
**Stack:** `college_erp_p14` (`docker-compose.prod.yml` + `docker-compose.staging.yml` — Caddy TLS, Nginx, 3 NestJS replicas, BullMQ worker, PgBouncer, PostgreSQL 16, Redis 7).

---

## 1. End-to-End Academic Workflows (`WF1`–`WF4`)

| Workflow | Steps Verified | Observed Result | Status |
| :--- | :--- | :--- | :--- |
| **WF1 — Attendance** | Admin provisions Faculty (`201`) → assigns `(25CS301, CSE-XX)` (`201`) → Faculty reads students (`200`) → simultaneous duplicate `POST /api/faculty/attendance/session` across **2 distinct replicas** → Student dashboard reflects `+1` → Admin verifies `AuditLog` | `crossReplicaSimultaneousStatuses: [201, 409]`, `beforeTotal: 30` → `afterTotal: 31`, `auditFound: true` | **Pass** |
| **WF2 — Marks & Results** | Faculty updates marks (`PATCH /api/faculty/marks` → `200`) → Student sees updated mark (`15/15`) → BullMQ worker processes `MARKS_UPDATED` `OutboxEvent` | `marksStatus: 200`, `stuMark: 15`, `outboxStatus: PROCESSED` | **Pass** |
| **WF3 — Timetable** | Admin upserts Wednesday P3 (`PUT /api/admin/timetable` → `200`) → Assigned Faculty sees slot → Student sees slot (Redis cache invalidated) → Unassigned Faculty denied (`403`) | `ttUpsert: 200`, `facSees: true`, `stuSees: true`, `unassignedFacStatus: 403` | **Pass** |
| **WF4 — User Lifecycle** | Admin provisions student → Student logs in → Admin deactivates account (`PATCH /api/admin/users/:id/status` → `200`) → existing session checked on **all 3 replicas** → denied login → Admin reactivates → login succeeds | `postDeactAcross3Replicas: [401, 401, 401]`, `deniedLoginStatus: 401`, `reactStatus: 200`, `reactLoginStatus: 200` | **Pass** |

---

## 2. AuthGuard DB Lookup Latency (Across 3 Replicas via PgBouncer)
- **Requests:** `80` round-robin `GET /api/auth/me` requests hitting `AuthGuard` PostgreSQL `User.isActive` check.
- **Latency:** `p50: 4.6ms`, `p95: 6.88ms`, `p99: 9.36ms`, `err5xx: 0`.

---

## 3. Automated Regression & Browser Notes
- **Backend Unit Tests (`npm test`):** `7/7` suites, `37/37` tests passed.
- **Backend E2E Security & Integration (`npm run test:security`):** `2/2` suites, `15/15` tests passed.
- **Frontend Lint & Build:** `eslint .` exited `0`, `vite build` exited `0`.
- **Browser Note:** Live `https://localhost/login` browser check hit `net::ERR_CERT_AUTHORITY_INVALID` on Caddy's local self-signed cert (not bypassed); full browser E2E against HTTP `http://localhost:5173` was verified in Phase 10B (`b0ca5af`), and live `StudentProfilePage`/`StudentCalendarPage` API wiring (`fb96668`) passed `eslint` + `vite build`.
