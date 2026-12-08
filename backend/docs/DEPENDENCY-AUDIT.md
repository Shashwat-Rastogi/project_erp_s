# Dependency Security Audit

Audit run date: `2026-12-08`

## Frontend (`frontend/`)
- **Command:** `npm audit --omit=dev`
- **Result:** `0` vulnerabilities found.

## Backend (`backend/`)
- **Command:** `npm audit --omit=dev`
- **Result:** `5` high-severity transitive findings:
  1. `prisma` (`6.19.3`) → `@prisma/config` → `deepmerge-ts < 8.0.0` (`GHSA-ggr8-5vv4-36mx`) and `effect <= 3.22.0` (`GHSA-7589-6fvf-x4pw`).
     - *Assessment:* `prisma` is a build/migration CLI tool (placed in `devDependencies` in `package.json`), not executed by runtime API request handlers.
  2. `zod < 4.6.6` (`GHSA-mrhx-c7xc-m3w5`: memory exhaustion on oversized constrained collections).
     - *Assessment:* `zod` is used strictly once at process startup in [env.validation.ts](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp_s/backend/src/config/env.validation.ts) against scalar environment variables, never on untrusted HTTP request collections.
- **Remediation Plan:** Avoided blind `npm audit fix --force` (which jumps `zod` to `4.6.7` breaking major version). Schedule planned upgrade of `prisma`/`@prisma/client` and `zod` v4 with full regression testing in CI.
