const BASE_URL = process.env.LOAD_BASE_URL || 'http://localhost:5000/api';
const MODE = process.env.PERF_MODE || 'baseline';
const LOAD_ORIGIN = process.env.LOAD_ORIGIN;
const LOAD_FORWARDED_PROTO = process.env.LOAD_FORWARDED_PROTO;
const WARMUP_MS = Number(process.env.PERF_WARMUP_MS || 1500);
const STUDENT_POOL_COUNT = Number(process.env.PERF_STUDENT_COUNT || 0);
const FACULTY_POOL_COUNT = Number(process.env.PERF_FACULTY_COUNT || 0);
const OVERRIDE_CONCURRENCY = process.env.PERF_CONCURRENCY
  ? Number(process.env.PERF_CONCURRENCY)
  : null;
const OVERRIDE_DURATION_MS = process.env.PERF_DURATION_MS
  ? Number(process.env.PERF_DURATION_MS)
  : null;
const DEMO_PASSWORD =
  process.env.PERF_PASSWORD || 'CollegeERP@2026';

function buildHeaders(extra = {}) {
  const headers = { ...extra };
  if (LOAD_ORIGIN) headers.Origin = LOAD_ORIGIN;
  if (LOAD_FORWARDED_PROTO) headers['X-Forwarded-Proto'] = LOAD_FORWARDED_PROTO;
  return headers;
}

const PROFILES = {
  baseline: { concurrency: 8, durationMs: 8000 },
  load: { concurrency: 25, durationMs: 12000 },
  stress: { concurrency: 60, durationMs: 12000 },
  spike: { concurrency: 80, durationMs: 8000 },
  soak: { concurrency: 15, durationMs: 60000 },
};

async function login(email, password) {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: buildHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    throw new Error(`Login failed for ${email}: HTTP ${res.status}`);
  }
  const setCookie = res.headers.get('set-cookie');
  if (!setCookie) {
    throw new Error(`No set-cookie returned for ${email} (check TLS/X-Forwarded-Proto)`);
  }
  return setCookie.split(';')[0];
}

function percentiles(values) {
  if (!values.length) return { p50Ms: 0, p95Ms: 0, p99Ms: 0 };
  const sorted = [...values].sort((a, b) => a - b);
  return {
    p50Ms: Number((sorted[Math.floor(sorted.length * 0.5)] || 0).toFixed(2)),
    p95Ms: Number((sorted[Math.floor(sorted.length * 0.95)] || 0).toFixed(2)),
    p99Ms: Number((sorted[Math.floor(sorted.length * 0.99)] || 0).toFixed(2)),
  };
}

function summarize(name, latencies, successLatencies, statuses, durationMs) {
  const total = latencies.length;
  const seconds = Math.max(durationMs / 1000, 0.001);
  const successCount = Object.entries(statuses)
    .filter(([code]) => Number(code) >= 200 && Number(code) < 300)
    .reduce((sum, [, c]) => sum + c, 0);
  const throttledCount = statuses['429'] || 0;
  const other4xxCount = Object.entries(statuses)
    .filter(([code]) => Number(code) >= 400 && Number(code) < 500 && Number(code) !== 429)
    .reduce((sum, [, c]) => sum + c, 0);
  const errors5xx = Object.entries(statuses)
    .filter(([code]) => Number(code) >= 500)
    .reduce((sum, [, c]) => sum + c, 0);

  return {
    workload: name,
    totalRequests: total,
    successfulRequests: successCount,
    throttledRequests: throttledCount,
    other4xxRequests: other4xxCount,
    errors5xx,
    offeredRps: Number((total / seconds).toFixed(1)),
    successfulRps: Number((successCount / seconds).toFixed(1)),
    throttledRps: Number((throttledCount / seconds).toFixed(1)),
    successLatencyMs: percentiles(successLatencies),
    overallLatencyMs: percentiles(latencies),
    error5xxPct: Number(((errors5xx / Math.max(total, 1)) * 100).toFixed(3)),
    statuses,
  };
}

async function runWorkload(name, concurrency, durationMs, taskFn, warmupMs = WARMUP_MS) {
  let warmupCounter = 0;
  if (warmupMs > 0) {
    const warmupEnd = Date.now() + warmupMs;
    await Promise.all(
      Array.from({ length: Math.min(concurrency, 8) }, async () => {
        while (Date.now() < warmupEnd) {
          await taskFn(warmupCounter++);
        }
      }),
    );
  }

  const latencies = [];
  const successLatencies = [];
  const statuses = {};
  const endTime = Date.now() + durationMs;
  const start = performance.now();
  let counter = 0;

  async function worker() {
    while (Date.now() < endTime) {
      const idx = counter++;
      const t0 = performance.now();
      const status = await taskFn(idx);
      const elapsed = performance.now() - t0;
      latencies.push(elapsed);
      if (status >= 200 && status < 300) {
        successLatencies.push(elapsed);
      }
      statuses[status] = (statuses[status] || 0) + 1;
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  return summarize(name, latencies, successLatencies, statuses, performance.now() - start);
}

async function loginPool(prefix, count, fallbackEmail) {
  if (count <= 0) {
    return [await login(fallbackEmail, DEMO_PASSWORD)];
  }
  const emails = Array.from(
    { length: count },
    (_, i) => `load.${prefix}.${String(i + 1).padStart(3, '0')}@abes.ac.in`,
  );
  const cookies = [];
  for (let i = 0; i < emails.length; i += 10) {
    const batch = emails.slice(i, i + 10);
    cookies.push(
      ...(await Promise.all(batch.map((email) => login(email, DEMO_PASSWORD)))),
    );
  }
  return cookies;
}

async function runProfile(modeName, profile, studentCookies, facultyCookies, adminCookie) {
  const readReport = await runWorkload(
    'cached_student_reads',
    profile.concurrency,
    profile.durationMs,
    async (idx) => {
      const cookie = studentCookies[idx % studentCookies.length];
      const res = await fetch(`${BASE_URL}/student/dashboard`, {
        headers: { Cookie: cookie },
      });
      await res.arrayBuffer();
      return res.status;
    },
  );

  const writeReport = await runWorkload(
    'transactional_attendance_writes',
    Math.max(2, Math.floor(profile.concurrency / 4)),
    Math.min(profile.durationMs, 5000),
    async (idx) => {
      const cookie = facultyCookies[idx % facultyCookies.length];
      const res = await fetch(`${BASE_URL}/faculty/attendance`, {
        method: 'PATCH',
        headers: buildHeaders({
          'Content-Type': 'application/json',
          Cookie: cookie,
        }),
        body: JSON.stringify({
          studentRollNumber: '2025CSE001',
          subjectCode: '25CS301',
          total: 30,
          present: 26,
          absent: 4,
        }),
      });
      await res.arrayBuffer();
      return res.status;
    },
  );

  const mixedReport = await runWorkload(
    'mixed_portal_workload',
    profile.concurrency,
    profile.durationMs,
    async (idx) => {
      const slot = idx % 10;
      if (slot < 6) {
        const cookie = studentCookies[idx % studentCookies.length];
        const path = slot < 3 ? '/student/dashboard' : slot < 5 ? '/student/profile' : '/student/calendar';
        const res = await fetch(`${BASE_URL}${path}`, { headers: { Cookie: cookie } });
        await res.arrayBuffer();
        return res.status;
      }
      if (slot < 9) {
        const cookie = facultyCookies[idx % facultyCookies.length];
        const path = slot === 6 ? '/faculty/me' : slot === 7 ? '/faculty/timetable' : '/faculty/students?section=CSE-XX&subjectCode=25CS301';
        const res = await fetch(`${BASE_URL}${path}`, { headers: { Cookie: cookie } });
        await res.arrayBuffer();
        return res.status;
      }
      const res = await fetch(`${BASE_URL}/admin/audit-logs?limit=20`, { headers: { Cookie: adminCookie } });
      await res.arrayBuffer();
      return res.status;
    },
  );

  return {
    mode: modeName,
    warmupMs: WARMUP_MS,
    pools: { students: studentCookies.length, faculty: facultyCookies.length, admins: 1 },
    profile,
    results: [readReport, writeReport, mixedReport],
  };
}

async function main() {
  const studentCookies = await loginPool('stu', STUDENT_POOL_COUNT, 'student@abes.ac.in');
  const facultyCookies = await loginPool('fac', FACULTY_POOL_COUNT, 'faculty@abes.ac.in');
  const adminCookie = await login('admin@abes.ac.in', DEMO_PASSWORD);

  const modesToRun =
    MODE === 'all' ? ['baseline', 'load', 'stress', 'spike'] : [MODE];
  const reports = [];

  for (const modeName of modesToRun) {
    const baseProfile = PROFILES[modeName] || PROFILES.baseline;
    const profile = {
      concurrency: OVERRIDE_CONCURRENCY ?? baseProfile.concurrency,
      durationMs: OVERRIDE_DURATION_MS ?? baseProfile.durationMs,
    };
    const report = await runProfile(
      modeName,
      profile,
      studentCookies,
      facultyCookies,
      adminCookie,
    );
    reports.push(report);
    if (report.results.some((r) => r.error5xxPct > 0.1)) {
      process.exitCode = 1;
    }
  }

  console.log(JSON.stringify(reports.length === 1 ? reports[0] : reports, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
