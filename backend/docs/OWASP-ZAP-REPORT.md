# OWASP ZAP Baseline Scan Report

Scan Date: `2026-12-08`
Scanner: `ghcr.io/zaproxy/zaproxy:stable` (`zap-baseline.py`)
Target: `http://host.docker.internal:5000/api/health`

## Initial Baseline Result
- **Summary:** `PASS: 67`, `FAIL-NEW: 0`, `WARN-NEW: 1`, `INFO: 0`
- **Finding (`[10049]` — Informational):** `Storable and Cacheable Content` on `/api/health` (API responses lacked an explicit `Cache-Control: no-store` directive).

## Remediation Implemented
- Added `/api` response header middleware in [app.setup.ts](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp_s/backend/src/app.setup.ts) setting:
  - `Cache-Control: no-store, no-cache, must-revalidate, private`
  - `Pragma: no-cache`
- Added regression assertion for `cache-control: ... no-store` in [erp.security.e2e-spec.ts](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp_s/backend/test/security/erp.security.e2e-spec.ts).

## Retest Result
- **Summary:** `PASS: 67`, `FAIL-NEW: 0`, `WARN-NEW: 1` (`Informational`)
- **Rule `[10049]` Status:** Changed from `Storable and Cacheable Content` to `Non-Storable Content` (confirming sensitive API responses are no longer cacheable).
- **Critical Headers Verified:** `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Strict-Transport-Security`, no `X-Powered-By` leak, no cross-domain misconfiguration.

## Remaining Scope
- Run an authenticated ZAP API scan (against `/api/auth/login` + student/faculty/admin routes using an OpenAPI/Postman import) and a baseline scan against the built Vite frontend (`vite preview --host`) in staging.
