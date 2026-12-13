# Phase 11 — Staging & Production Acceptance Record

**Date:** `2026-12-14`
**Commit Baseline:** `8e3d7a7` on `Shashwat-Rastogi/project_erp_s:main` (PR ready for `pushpendra-0809/project_erp:main`)

---

## 1. Three-Stage Acceptance Status
- **Local Technical Acceptance:** **Complete** *(Local Caddy TLS stack `college_erp_stage`, security, reliability & cross-portal workflows)*
- **Remote Operational Acceptance:** **Pending** *(Cloud VM provisioning, real-domain TLS, 30–60 min soak & remote drills)*
- **Institutional Acceptance:** **Pending** *(Faculty & Management stakeholder sign-off)*

---

## 2. Deployment Verification (`college_erp_stage`, Caddy TLS + Nginx + 3 Replicas)
- **HTTP → HTTPS Redirect:** `http://localhost/api/health` → `308` (`Location: https://localhost/api/health`).
- **HTTPS Edge & Metrics Boundary:** `https://localhost/api/health` → `200` (`database: up`, `redis: up`); `https://localhost/api/metrics` → `403`.
- **Secure Cookie & Session Continuity:** `POST https://localhost/api/auth/login` issued `Set-Cookie: erp.sid=...; HttpOnly; Secure; SameSite=Lax`; `/api/auth/me` and `/api/student/dashboard` returned `200`; `POST /api/auth/logout` immediately invalidated the session (`401`).
- **Network & Port Isolation:** `docker ps` confirmed only `caddy` (`80`, `443`) and `grafana` (`127.0.0.1:3000`) bind host ports; `frontend`, `postgres`, `pgbouncer`, `redis`, `backend-1..3`, `worker`, and `prometheus` expose zero host ports.

---

## 3. Security, Workflow & Recovery Evidence
- **GitHub Actions (`8e3d7a7`):** **CI (`#14`)** passed (`59s`); **Security Scans (`#14`)** passed (`27s` — Gitleaks + npm audit + Trivy).
- **Automated Tests:** Backend unit `29/29` passed; Security E2E `9/9` passed; Frontend `eslint` + `vite build` passed.
- **OWASP ZAP Frontend Baseline (`http://frontend`):** `62 PASS`, `0 FAIL`, `6` low/informational header warnings on `/assets/`.
- **OWASP ZAP Authenticated API Scan (`openapi.json`, `53` URLs):** `120 PASS`, `0 FAIL`, `1` informational warning (`Unexpected Content-Type [100001]` on SPA fallback).
- **Cross-Portal Academic Workflows:**
  - Faculty session attendance (`201`) + `pg_advisory_xact_lock` on `(section, subjectCode, date, timeSlot)` verified with genuinely simultaneous duplicate `POST /api/faculty/attendance/session` requests (`statuses: [201, 409]`, Student dashboard incremented `+1` only).
  - Faculty marks update (`200`) → Student dashboard marks updated (`14`).
  - Admin user provisioning (`403` for Faculty, `409` on duplicate email, atomic rollback on profile error), faculty assignment (`201`), and timetable upsert (`200`) → reflected in both Faculty and Student portals.
- **Backup, Restore & Restart Drills:** `pg_dump -Fc` (`30.0K`) → `pg_restore --clean --if-exists --no-owner` exited `0` (`User` count = `5`); `docker restart backend-1 worker-1` kept `https://localhost/api/health` returning `200`.

---

## 4. Remaining For Final Go-Live
- Merge PR into `pushpendra-0809/project_erp:main`.
- Provision free-tier cloud VM (Oracle Cloud Always Free / Student Pack), run `docker-compose.prod.yml` + `docker-compose.staging.yml` with real domain DNS, execute 30–60 min soak test, and record Faculty/Management institutional sign-off.
