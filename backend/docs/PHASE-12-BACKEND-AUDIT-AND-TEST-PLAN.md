# Phase 12 — Backend Integration Audit & Comprehensive Test Plan

**Audit Date:** `2026-12-14`  
**Repository:** `project_erp` (`backend/`) at commit `0e5c73a`  
**Scope:** Full code-level audit of `Auth`, `Student`, `Faculty`, `Admin`, `Prisma`, `Redis`, `Outbox/Worker`, `Security Guards`, and `Test Coverage` prior to Phase 11B/11C implementation.

---

## 1. Existing Endpoints & Implementation Status

| Module | Endpoint | Role / Auth | Status | Automated E2E Coverage |
| :--- | :--- | :--- | :--- | :--- |
| **Health** | `GET /api/health` | `@Public()` | Implemented | Smoke-tested |
| **Metrics** | `GET /api/metrics` | `@Public()` (Nginx `403` at edge) | Implemented | Unit (`phase8f`) + Nginx `403` |
| **Auth** | `POST /api/auth/login` | `@Public()` + Argon2id + `session.regenerate` | Implemented | Covered (`erp.security.e2e-spec.ts`) |
| **Auth** | `GET /api/auth/me` | Authenticated (`STUDENT`, `FACULTY`, `ADMIN`) | Implemented | Covered (`erp.security.e2e-spec.ts`) |
| **Auth** | `POST /api/auth/logout` | Authenticated | Implemented | Covered (`erp.security.e2e-spec.ts`) |
| **Student** | `GET /api/student/dashboard` | `STUDENT` (session `userId` only) | Implemented + Redis cache | Covered (`erp.security.e2e-spec.ts`) |
| **Student** | `GET /api/student/profile` | `STUDENT` (session `userId` only) | Implemented | **Missing E2E** |
| **Student** | `GET /api/student/calendar` | `STUDENT` | Implemented + Redis cache | **Missing E2E** |
| **Faculty** | `GET /api/faculty/me` | `FACULTY` (session `userId` only) | Implemented | Covered (`erp.security.e2e-spec.ts`) |
| **Faculty** | `GET /api/faculty/students` | `FACULTY` + `FacultyAssignment` check | Implemented | Covered (`erp.security.e2e-spec.ts`) |
| **Faculty** | `PATCH /api/faculty/attendance` | `FACULTY` + `FacultyAssignment` + Tx Audit/Outbox | Implemented | Covered (`erp.security.e2e-spec.ts`) |
| **Faculty** | `POST /api/faculty/attendance/session` | `FACULTY` + `FacultyAssignment` + `pg_advisory_xact_lock` | Implemented | **Missing E2E** |
| **Faculty** | `PATCH /api/faculty/marks` | `FACULTY` + `FacultyAssignment` + Tx Audit/Outbox | Implemented | Covered (`erp.security.e2e-spec.ts`) |
| **Faculty** | `GET /api/faculty/timetable` | `FACULTY` (filtered to assigned `(section, subjectId)`) | Implemented | **Missing E2E** |
| **Faculty** | `GET /api/faculty/calendar` | `FACULTY` | Implemented | **Missing E2E** |
| **Admin** | `GET /api/admin/audit-logs` | `ADMIN` | Implemented | Covered (`erp.security.e2e-spec.ts`) |
| **Admin** | `POST /api/admin/users` | `ADMIN` + Argon2id + Tx Audit | Implemented | **Missing E2E** |
| **Admin** | `POST /api/admin/faculty-assignments` | `ADMIN` + Tx Audit | Implemented | Covered (`erp.security.e2e-spec.ts`) |
| **Admin** | `PUT /api/admin/timetable` | `ADMIN` + Tx Audit/Outbox + cache `del` | Implemented | Covered (`erp.security.e2e-spec.ts`) |

---

## 2. Missing API Functionality Required by the Three Portals
1. **Management Portal Read/Manage Endpoints (`AdminController`):**
   - `GET /api/admin/users`: List users with role and `isActive` status (currently `AdminController` can create users via `POST /api/admin/users`, but cannot list or inspect them).
   - `PATCH /api/admin/users/:id/status`: Activate/deactivate accounts (plus revoke active Redis sessions on deactivation).
   - `GET /api/admin/faculty-assignments`: List existing faculty-subject-section mappings for the Management UI.
   - `GET /api/admin/audit-logs` filtering: Currently accepts `limit` only (`1..200`); needs optional `action` and `resource` filters for audit review.
2. **Frontend-Backend Wiring Gaps (`frontend/`):**
   - [StudentProfilePage.jsx](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp/frontend/src/features/student/pages/StudentProfilePage.jsx) and [StudentCalendarPage.jsx](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp/frontend/src/features/student/pages/StudentCalendarPage.jsx) do not yet call `getStudentProfile()` and `getStudentCalendar()` from [studentService.js](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp/frontend/src/services/studentService.js).

---

## 3. Authorization & Ownership Coverage Findings
- **Strong Baseline:** Global `AuthGuard` + `RolesGuard` enforce default-deny; `StudentController` derives identity solely from `req.session.user.userId`; `FacultyService.verifyAssignment` enforces `(facultyId, subjectId, section)` ownership before reads and writes.
- **Finding A — Missing `Origin`/`Referer` in `CsrfOriginGuard` ([csrf-origin.guard.ts](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp/backend/src/common/guards/csrf-origin.guard.ts#L59-L61)):**
  - If both `Origin` and `Referer` are absent on a state-changing request (`POST`/`PATCH`/`PUT`/`DELETE`), `canActivate` returns `true`. In production (`NODE_ENV === 'production'`), authenticated browser mutations with a session cookie and missing `Origin`/`Referer` should be rejected unless explicitly exempted.
- **Finding B — Session Validity After User Deactivation ([auth.guard.ts](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp/backend/src/common/guards/auth.guard.ts)):**
  - `AuthGuard` trusts `request.session.user` in Redis until TTL expiry without checking `User.isActive`. Deactivating a user should immediately purge their Redis sessions (or `AuthGuard` should verify active status).

---

## 4. Database Transaction, Validation & Consistency Risks
- **Finding C — Duplicate `rollNumber` / `employeeCode` Returns `500` ([admin.service.ts](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp/backend/src/admin/admin.service.ts)):**
  - `AdminService.createUser` checks duplicate `email` (`409 Conflict`), but if `rollNumber` or `employeeCode` already exists, Prisma throws `P2002` inside `$transaction`. The transaction rolls back atomically (verified), **but** `AllExceptionsFilter` surfaces `500 Internal Server Error` instead of `409 Conflict`.
- **Finding D — Loose DTO Bounds ([upsert-timetable.dto.ts](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp/backend/src/admin/dto/upsert-timetable.dto.ts), [assign-faculty.dto.ts](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp/backend/src/admin/dto/assign-faculty.dto.ts)):**
  - `UpsertTimetableDto` lacks `@MaxLength` bounds on `section`, `timeRange`, `subjectCode`, `facultyName`, `room`, and `@IsIn([...])` on `dayOfWeek`. `AssignFacultyDto` lacks `@MinLength(1)` / `@MaxLength(32)`.
- **Finding E — `OutboxRelayService` Transaction Lock Window ([outbox-relay.service.ts](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp/backend/src/worker/outbox-relay.service.ts)):**
  - `relayPendingEvents()` awaits `this.queue.add(...)` (Redis I/O) while holding the PostgreSQL `FOR UPDATE SKIP LOCKED` transaction open. Under Redis slowdowns, this holds DB row locks longer; keep Redis timeouts tight and monitor `pg_stat_activity`.
- **Verified Safe:**
  - `POST /api/faculty/attendance/session` uses `pg_advisory_xact_lock(hashtext(sessionKey))` on `${section}:${subjectCode}:${date}:${timeSlot}` (`[201, 409]` verified under simultaneous `Promise.all`).
  - `AdminService.upsertTimetableSlot` invalidates `erp:cache:timetable:${dto.section}` post-commit; `CacheService` protects against cache-write races and stampedes (`cacheGeneration` + `inflightLoads`).

---

## 5. Missing Automated Tests (Phase 11B Test Plan)
Expand [erp.security.e2e-spec.ts](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp/backend/test/security/erp.security.e2e-spec.ts) (or add `backend/test/integration/phase11b.integration-spec.ts`) to cover:
1. **New Endpoints RBAC & Ownership:**
   - `GET /api/student/profile` and `GET /api/student/calendar` (`STUDENT` `200`, `FACULTY`/`ADMIN` `403`, unauthenticated `401`).
   - `GET /api/faculty/timetable` and `GET /api/faculty/calendar` (`FACULTY` scoped `200`, `STUDENT`/`ADMIN` `403`).
   - `POST /api/faculty/attendance/session` (assigned `201`, unassigned `403`, cross-section student `403`, simultaneous duplicate `[201, 409]`, `AuditLog` + `OutboxEvent` assertions).
   - `POST /api/admin/users` (`ADMIN` `201`, `STUDENT`/`FACULTY` `403`, duplicate email `409`, duplicate `rollNumber`/`employeeCode` `409` + atomic rollback verified in DB).
2. **CsrfOriginGuard:** Rejecting authenticated state-changing requests with missing `Origin`/`Referer` in production mode.
3. **Outbox Integration:** Real PostgreSQL + BullMQ test for `recoverStaleDispatched()` removing terminal `completed`/`failed` jobs and re-dispatching.

---

## 6. Prioritized Remediation Order (Before Phase 11C)
| Priority | Item | Target File(s) |
| :--- | :--- | :--- |
| **P0 (Security)** | Reject missing `Origin`/`Referer` on authenticated state-changing requests in production | [csrf-origin.guard.ts](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp/backend/src/common/guards/csrf-origin.guard.ts) |
| **P1 (Correctness)** | Map `P2002` unique constraint errors (`rollNumber`, `employeeCode`) in `createUser` to `409 Conflict` | [admin.service.ts](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp/backend/src/admin/admin.service.ts) |
| **P1 (Validation)** | Add `@MinLength`/`@MaxLength`/`@IsIn` bounds to `UpsertTimetableDto` and `AssignFacultyDto` | [upsert-timetable.dto.ts](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp/backend/src/admin/dto/upsert-timetable.dto.ts), [assign-faculty.dto.ts](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp/backend/src/admin/dto/assign-faculty.dto.ts) |
| **P1 (Tests)** | Add automated integration/E2E tests for all 6 untested endpoints + concurrent duplicate session + rollback | `backend/test/` |
| **P2 (Management API)** | Add `GET /api/admin/users`, `PATCH /api/admin/users/:id/status` (with session purge), and `GET /api/admin/faculty-assignments` | [admin.controller.ts](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp/backend/src/admin/admin.controller.ts), [admin.service.ts](file:///C:/Users/LOQ/.gemini/antigravity/scratch/project_erp/backend/src/admin/admin.service.ts) |
