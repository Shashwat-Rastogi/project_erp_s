import { INestApplication } from '@nestjs/common';
import { ClassType, Role } from '@prisma/client';
import * as argon2 from 'argon2';
import Redis from 'ioredis';
import request from 'supertest';
import { PrismaService } from '../../src/prisma/prisma.service';
import { createSecurityTestApp } from '../helpers/test-app';

describe('Phase 13C: Student, Faculty, Admin & Concurrency Integration E2E', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let redis: Redis;

  const password = 'SecTest@Password123';
  const origin = 'http://localhost:5173';
  const emails = {
    studentA: 'p13c.student.a@abes.ac.in',
    studentB: 'p13c.student.b@abes.ac.in',
    facultyA: 'p13c.faculty.a@abes.ac.in',
    facultyB: 'p13c.faculty.b@abes.ac.in',
    admin: 'p13c.admin@abes.ac.in',
    provisionedStu: 'p13c.prov.stu@abes.ac.in',
    rollbackStu: 'p13c.rollback.stu@abes.ac.in',
  };

  let subject1Id = '';
  let subject2Id = '';

  beforeAll(async () => {
    const setup = await createSecurityTestApp();
    app = setup.app;
    prisma = setup.prisma;
    redis = setup.redis;

    await prisma.user.deleteMany({
      where: { email: { in: Object.values(emails) } },
    });
    await prisma.timetableSlot.deleteMany({
      where: { section: { in: ['P13C-A', 'P13C-B'] } },
    });
    await prisma.subject.deleteMany({
      where: { code: { in: ['P13C1', 'P13C2'] } },
    });

    const passwordHash = await argon2.hash(password, { type: argon2.argon2id });

    const [, , facA, facB] = await Promise.all([
      prisma.user.create({
        data: {
          email: emails.studentA,
          passwordHash,
          role: Role.STUDENT,
          studentProfile: {
            create: {
              rollNumber: 'P13CA01',
              fullName: 'P13C Student A',
              section: 'P13C-A',
              labGroup: 'G1',
              electiveCode: 'P13C1',
              semester: 'III',
              session: '2026-27',
              timetableEffectiveFrom: '2026-08-01',
              classroom: 'Room A',
            },
          },
        },
      }),
      prisma.user.create({
        data: {
          email: emails.studentB,
          passwordHash,
          role: Role.STUDENT,
          studentProfile: {
            create: {
              rollNumber: 'P13CB01',
              fullName: 'P13C Student B',
              section: 'P13C-B',
              labGroup: 'G2',
              electiveCode: 'P13C2',
              semester: 'III',
              session: '2026-27',
              timetableEffectiveFrom: '2026-08-01',
              classroom: 'Room B',
            },
          },
        },
      }),
      prisma.user.create({
        data: {
          email: emails.facultyA,
          passwordHash,
          role: Role.FACULTY,
          facultyProfile: {
            create: {
              employeeCode: 'P13CFAC1',
              fullName: 'P13C Faculty A',
              department: 'CSE',
            },
          },
        },
        include: { facultyProfile: true },
      }),
      prisma.user.create({
        data: {
          email: emails.facultyB,
          passwordHash,
          role: Role.FACULTY,
          facultyProfile: {
            create: {
              employeeCode: 'P13CFAC2',
              fullName: 'P13C Faculty B',
              department: 'CSE',
            },
          },
        },
        include: { facultyProfile: true },
      }),
      prisma.user.create({
        data: {
          email: emails.admin,
          passwordHash,
          role: Role.ADMIN,
        },
      }),
    ]);

    const sub1 = await prisma.subject.create({
      data: { code: 'P13C1', name: 'Phase 13C Subject 1' },
    });
    const sub2 = await prisma.subject.create({
      data: { code: 'P13C2', name: 'Phase 13C Subject 2' },
    });
    subject1Id = sub1.id;
    subject2Id = sub2.id;

    await prisma.facultyAssignment.createMany({
      data: [
        {
          facultyId: facA.facultyProfile!.id,
          subjectId: subject1Id,
          section: 'P13C-A',
        },
        {
          facultyId: facB.facultyProfile!.id,
          subjectId: subject2Id,
          section: 'P13C-B',
        },
      ],
    });

    await prisma.timetableSlot.createMany({
      data: [
        {
          section: 'P13C-A',
          dayOfWeek: 'Monday',
          periodNumber: 1,
          timeRange: '08.50-09.40',
          subjectId: subject1Id,
          facultyName: 'P13C Faculty A',
          room: 'A-101',
          type: ClassType.THEORY,
        },
        {
          section: 'P13C-B',
          dayOfWeek: 'Monday',
          periodNumber: 2,
          timeRange: '09.40-10.30',
          subjectId: subject2Id,
          facultyName: 'P13C Faculty B',
          room: 'B-202',
          type: ClassType.THEORY,
        },
      ],
    });
  }, 30000);

  afterAll(async () => {
    await prisma.auditLog.deleteMany({
      where: {
        action: 'FACULTY_SESSION_ATTENDANCE_SAVE',
        resourceId: 'P13C-A:P13C1',
      },
    });
    await prisma.user.deleteMany({
      where: { email: { in: Object.values(emails) } },
    });
    await prisma.timetableSlot.deleteMany({
      where: { section: { in: ['P13C-A', 'P13C-B'] } },
    });
    await prisma.subject.deleteMany({
      where: { code: { in: ['P13C1', 'P13C2'] } },
    });
    const testKeys = await redis.keys('erp:test:sess:*');
    if (testKeys.length > 0) {
      await redis.del(...testKeys);
    }
    await app.close();
  });

  async function loginAs(email: string) {
    const agent = request.agent(app.getHttpServer());
    await agent.post('/api/auth/login').send({ email, password }).expect(200);
    return agent;
  }

  it('scopes GET /api/student/profile & /api/student/calendar to STUDENT only', async () => {
    const stuAgent = await loginAs(emails.studentA);
    const facAgent = await loginAs(emails.facultyA);
    const adminAgent = await loginAs(emails.admin);

    const profileRes = await stuAgent.get('/api/student/profile').expect(200);
    expect(profileRes.body.rollNumber).toBe('P13CA01');
    expect(profileRes.body.email).toBe(emails.studentA);

    const calRes = await stuAgent.get('/api/student/calendar').expect(200);
    expect(Array.isArray(calRes.body.events)).toBe(true);

    await facAgent.get('/api/student/profile').expect(403);
    await facAgent.get('/api/student/calendar').expect(403);
    await adminAgent.get('/api/student/profile').expect(403);
  });

  it('filters GET /api/faculty/timetable to assigned sections and enforces FACULTY RBAC on calendar', async () => {
    const facAAgent = await loginAs(emails.facultyA);
    const stuAgent = await loginAs(emails.studentA);
    const adminAgent = await loginAs(emails.admin);

    const ttRes = await facAAgent.get('/api/faculty/timetable').expect(200);
    const monday = ttRes.body.scheduleByDay?.Monday ?? [];
    expect(monday).toHaveLength(1);
    expect(monday[0].code).toBe('P13C1');
    expect(monday[0].section).toBe('P13C-A');

    const calRes = await facAAgent.get('/api/faculty/calendar').expect(200);
    expect(Array.isArray(calRes.body.events)).toBe(true);

    await stuAgent.get('/api/faculty/timetable').expect(403);
    await stuAgent.get('/api/faculty/calendar').expect(403);
    await adminAgent.get('/api/faculty/timetable').expect(403);
  });

  it('enforces assignment boundaries and serializes simultaneous duplicate POST /api/faculty/attendance/session', async () => {
    const facAAgent = await loginAs(emails.facultyA);
    const facBAgent = await loginAs(emails.facultyB);
    const stuAgent = await loginAs(emails.studentA);

    // Unassigned faculty B and cross-section student are rejected.
    await facBAgent
      .post('/api/faculty/attendance/session')
      .set('Origin', origin)
      .send({
        section: 'P13C-A',
        subjectCode: 'P13C1',
        date: '2026-12-14',
        timeSlot: '08.50-09.40',
        records: [{ studentRollNumber: 'P13CA01', status: 'PRESENT' }],
      })
      .expect(403);

    await facAAgent
      .post('/api/faculty/attendance/session')
      .set('Origin', origin)
      .send({
        section: 'P13C-A',
        subjectCode: 'P13C1',
        date: '2026-12-14',
        timeSlot: '08.50-09.40',
        records: [{ studentRollNumber: 'P13CB01', status: 'PRESENT' }],
      })
      .expect(403);

    await stuAgent
      .post('/api/faculty/attendance/session')
      .set('Origin', origin)
      .send({
        section: 'P13C-A',
        subjectCode: 'P13C1',
        records: [{ studentRollNumber: 'P13CA01', status: 'PRESENT' }],
      })
      .expect(403);

    // Simultaneous duplicate submissions: 1 succeeds (201), 1 fails (409 Conflict).
    const payload = {
      section: 'P13C-A',
      subjectCode: 'P13C1',
      date: '2026-12-14',
      timeSlot: '08.50-09.40',
      records: [{ studentRollNumber: 'P13CA01', status: 'PRESENT' }],
    };

    const [r1, r2] = await Promise.all([
      facAAgent
        .post('/api/faculty/attendance/session')
        .set('Origin', origin)
        .send(payload),
      facAAgent
        .post('/api/faculty/attendance/session')
        .set('Origin', origin)
        .send(payload),
    ]);

    expect([r1.status, r2.status].sort((a, b) => a - b)).toEqual([201, 409]);

    const stuProfile = await prisma.studentProfile.findUniqueOrThrow({
      where: { rollNumber: 'P13CA01' },
    });
    const summary = await prisma.attendanceSummary.findUniqueOrThrow({
      where: {
        studentId_subjectId: {
          studentId: stuProfile.id,
          subjectId: subject1Id,
        },
      },
    });
    expect(summary.total).toBe(1);
    expect(summary.present).toBe(1);
  });

  it('enforces RBAC, 409 Conflict, and atomic rollback on POST /api/admin/users', async () => {
    const adminAgent = await loginAs(emails.admin);
    const facAgent = await loginAs(emails.facultyA);
    const stuAgent = await loginAs(emails.studentA);

    await facAgent
      .post('/api/admin/users')
      .set('Origin', origin)
      .send({
        email: emails.provisionedStu,
        password,
        role: Role.STUDENT,
        fullName: 'Forbidden',
        rollNumber: 'P13CFORB',
      })
      .expect(403);

    await stuAgent
      .post('/api/admin/users')
      .set('Origin', origin)
      .send({
        email: emails.provisionedStu,
        password,
        role: Role.STUDENT,
        fullName: 'Forbidden',
        rollNumber: 'P13CFORB',
      })
      .expect(403);

    const createRes = await adminAgent
      .post('/api/admin/users')
      .set('Origin', origin)
      .send({
        email: emails.provisionedStu,
        password,
        role: Role.STUDENT,
        fullName: 'Provisioned Student',
        rollNumber: 'P13CPROV1',
        section: 'P13C-A',
      })
      .expect(201);
    expect(createRes.body.email).toBe(emails.provisionedStu);
    expect(createRes.body).not.toHaveProperty('passwordHash');

    // Duplicate email -> 409
    await adminAgent
      .post('/api/admin/users')
      .set('Origin', origin)
      .send({
        email: emails.provisionedStu,
        password,
        role: Role.STUDENT,
        fullName: 'Dup Email',
        rollNumber: 'P13CDUP2',
      })
      .expect(409);

    // Duplicate rollNumber -> 409 and User row rolled back atomically
    await adminAgent
      .post('/api/admin/users')
      .set('Origin', origin)
      .send({
        email: emails.rollbackStu,
        password,
        role: Role.STUDENT,
        fullName: 'Rollback Student',
        rollNumber: 'P13CPROV1',
      })
      .expect(409);

    const rolledBackUser = await prisma.user.findUnique({
      where: { email: emails.rollbackStu },
    });
    expect(rolledBackUser).toBeNull();
  });

  it('supports paginated GET /api/admin/users (without passwordHash), GET /api/admin/faculty-assignments, and filtered audit logs', async () => {
    const adminAgent = await loginAs(emails.admin);
    const facAgent = await loginAs(emails.facultyA);
    const stuAgent = await loginAs(emails.studentA);

    await facAgent.get('/api/admin/users').expect(403);
    await stuAgent.get('/api/admin/users').expect(403);
    await facAgent.get('/api/admin/faculty-assignments').expect(403);

    const usersRes = await adminAgent
      .get('/api/admin/users?page=1&limit=10&search=p13c.student.a')
      .expect(200);
    expect(usersRes.body.total).toBeGreaterThanOrEqual(1);
    expect(usersRes.body.users[0].email).toBe(emails.studentA);
    expect(usersRes.body.users[0]).not.toHaveProperty('passwordHash');

    const assignRes = await adminAgent
      .get('/api/admin/faculty-assignments?section=P13C-A')
      .expect(200);
    expect(assignRes.body.assignments).toHaveLength(1);
    expect(assignRes.body.assignments[0].subjectCode).toBe('P13C1');

    const auditRes = await adminAgent
      .get('/api/admin/audit-logs?limit=10&action=ADMIN_USER_CREATE')
      .expect(200);
    expect(
      auditRes.body.logs.every(
        (l: { action: string }) => l.action === 'ADMIN_USER_CREATE',
      ),
    ).toBe(true);
  });
});
