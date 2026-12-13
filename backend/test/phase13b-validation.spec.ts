import { ConflictException } from '@nestjs/common';
import { ClassType, Prisma, Role } from '@prisma/client';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { AdminService } from '../src/admin/admin.service';
import { AssignFacultyDto } from '../src/admin/dto/assign-faculty.dto';
import { UpsertTimetableDto } from '../src/admin/dto/upsert-timetable.dto';
import { PrismaService } from '../src/prisma/prisma.service';
import { CacheService } from '../src/redis/cache.service';

describe('Phase 13B: Prisma P2002 Mapping & Admin DTO Validation', () => {
  it('maps Prisma P2002 unique violation in createUser to ConflictException without internal details', async () => {
    const p2002 = new Prisma.PrismaClientKnownRequestError(
      'Unique constraint failed on the fields: (`rollNumber`)',
      { code: 'P2002', clientVersion: '6.19.3' },
    );
    const prisma = {
      user: { findUnique: jest.fn().mockResolvedValue(null) },
      $transaction: jest.fn().mockRejectedValue(p2002),
    } as unknown as PrismaService;
    const cache = { del: jest.fn() } as unknown as CacheService;

    const service = new AdminService(prisma, cache);

    await expect(
      service.createUser('admin-1', {
        email: 'new.stu@abes.ac.in',
        password: 'Password@123',
        role: Role.STUDENT,
        fullName: 'New Student',
        rollNumber: '2025CSE001',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('rejects invalid dayOfWeek and oversized fields in UpsertTimetableDto', async () => {
    const invalid = plainToInstance(UpsertTimetableDto, {
      section: '',
      dayOfWeek: 'Funday',
      periodNumber: 1,
      timeRange: '08.50-09.40',
      subjectCode: '25CS301',
      facultyName: 'Faculty A',
      room: 'R'.repeat(40),
      type: ClassType.THEORY,
    });

    const errors = await validate(invalid);
    const props = errors.map((e) => e.property);
    expect(props).toEqual(
      expect.arrayContaining(['section', 'dayOfWeek', 'room']),
    );
  });

  it('rejects empty or oversized fields in AssignFacultyDto', async () => {
    const invalid = plainToInstance(AssignFacultyDto, {
      employeeCode: '',
      subjectCode: 'S'.repeat(40),
      section: 'CSE-XX',
    });

    const errors = await validate(invalid);
    const props = errors.map((e) => e.property);
    expect(props).toEqual(
      expect.arrayContaining(['employeeCode', 'subjectCode']),
    );
  });
});
