import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SaveSessionAttendanceDto } from './dto/save-session-attendance.dto';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';
import { UpdateMarksDto } from './dto/update-marks.dto';

@Injectable()
export class FacultyService {
  constructor(private readonly prisma: PrismaService) {}

  async getFacultyDashboard(userId: string) {
    const faculty = await this.prisma.facultyProfile.findUnique({
      where: { userId },
      include: {
        user: { select: { email: true, role: true } },
        assignments: {
          include: { subject: true },
          orderBy: [{ section: 'asc' }, { subject: { code: 'asc' } }],
        },
      },
    });

    if (!faculty) {
      throw new NotFoundException('Faculty profile not found');
    }

    return {
      employeeCode: faculty.employeeCode,
      fullName: faculty.fullName,
      email: faculty.user.email,
      department: faculty.department,
      assignments: faculty.assignments.map((a) => ({
        id: a.id,
        section: a.section,
        subjectCode: a.subject.code,
        subjectName: a.subject.name,
      })),
    };
  }

  private async verifyAssignment(
    userId: string,
    section: string,
    subjectCode: string,
  ) {
    const faculty = await this.prisma.facultyProfile.findUnique({
      where: { userId },
    });
    if (!faculty) {
      throw new NotFoundException('Faculty profile not found');
    }

    const subject = await this.prisma.subject.findUnique({
      where: { code: subjectCode },
    });
    if (!subject) {
      throw new NotFoundException(`Subject ${subjectCode} not found`);
    }

    const assignment = await this.prisma.facultyAssignment.findUnique({
      where: {
        facultyId_subjectId_section: {
          facultyId: faculty.id,
          subjectId: subject.id,
          section,
        },
      },
    });

    if (!assignment) {
      throw new ForbiddenException(
        `Faculty is not assigned to ${subjectCode} for section ${section}`,
      );
    }

    return { faculty, subject, assignment };
  }

  async getAssignedStudents(
    userId: string,
    section: string,
    subjectCode: string,
  ) {
    const { subject } = await this.verifyAssignment(
      userId,
      section,
      subjectCode,
    );

    const students = await this.prisma.studentProfile.findMany({
      where: { section },
      include: {
        attendanceRecords: {
          where: { subjectId: subject.id },
        },
        semesterResults: {
          where: { isCurrent: true },
          include: {
            subjects: { where: { code: subjectCode } },
          },
        },
      },
      orderBy: { rollNumber: 'asc' },
    });

    return {
      section,
      subjectCode: subject.code,
      subjectName: subject.name,
      students: students.map((s) => ({
        rollNumber: s.rollNumber,
        fullName: s.fullName,
        attendance: s.attendanceRecords[0] ?? null,
        currentMarks: s.semesterResults[0]?.subjects[0] ?? null,
      })),
    };
  }

  async updateAttendance(
    userId: string,
    dto: UpdateAttendanceDto,
    ipAddress?: string,
  ) {
    if (dto.present + dto.absent !== dto.total) {
      throw new BadRequestException(
        'present + absent must equal total lectures',
      );
    }

    const student = await this.prisma.studentProfile.findUnique({
      where: { rollNumber: dto.studentRollNumber },
    });
    if (!student) {
      throw new NotFoundException(
        `Student ${dto.studentRollNumber} not found`,
      );
    }

    const { subject } = await this.verifyAssignment(
      userId,
      student.section,
      dto.subjectCode,
    );

    // Business change and audit record are committed in the same DB transaction.
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.attendanceSummary.findUnique({
        where: {
          studentId_subjectId: {
            studentId: student.id,
            subjectId: subject.id,
          },
        },
      });

      const updated = await tx.attendanceSummary.upsert({
        where: {
          studentId_subjectId: {
            studentId: student.id,
            subjectId: subject.id,
          },
        },
        update: {
          total: dto.total,
          present: dto.present,
          absent: dto.absent,
          verified: true,
        },
        create: {
          studentId: student.id,
          subjectId: subject.id,
          total: dto.total,
          present: dto.present,
          absent: dto.absent,
          verified: true,
        },
      });

      await tx.auditLog.create({
        data: {
          actorUserId: userId,
          action: 'FACULTY_ATTENDANCE_UPDATE',
          resource: 'AttendanceSummary',
          resourceId: updated.id,
          ipAddress,
          metadata: {
            studentRollNumber: student.rollNumber,
            section: student.section,
            subjectCode: subject.code,
            previous: existing
              ? {
                  total: existing.total,
                  present: existing.present,
                  absent: existing.absent,
                }
              : null,
            next: {
              total: updated.total,
              present: updated.present,
              absent: updated.absent,
            },
          },
        },
      });

      await tx.outboxEvent.create({
        data: {
          eventType: 'ATTENDANCE_UPDATED',
          payload: {
            studentRollNumber: student.rollNumber,
            section: student.section,
            subjectCode: subject.code,
            total: updated.total,
            present: updated.present,
            absent: updated.absent,
          },
        },
      });

      return updated;
    });
  }

  async updateMarks(
    userId: string,
    dto: UpdateMarksDto,
    ipAddress?: string,
  ) {
    if (dto.obtained > dto.max) {
      throw new BadRequestException('obtained marks cannot exceed max marks');
    }

    const student = await this.prisma.studentProfile.findUnique({
      where: { rollNumber: dto.studentRollNumber },
    });
    if (!student) {
      throw new NotFoundException(
        `Student ${dto.studentRollNumber} not found`,
      );
    }

    const { subject } = await this.verifyAssignment(
      userId,
      student.section,
      dto.subjectCode,
    );

    return this.prisma.$transaction(async (tx) => {
      const semesterResult = await tx.semesterResult.findUnique({
        where: {
          studentId_semester: {
            studentId: student.id,
            semester: dto.semester,
          },
        },
        include: { subjects: true },
      });

      if (!semesterResult) {
        throw new NotFoundException(
          `Semester result (${dto.semester}) not found for ${dto.studentRollNumber}`,
        );
      }

      const existingSubjectResult = semesterResult.subjects.find(
        (s) => s.code === subject.code,
      );

      const saved = existingSubjectResult
        ? await tx.subjectResult.update({
            where: { id: existingSubjectResult.id },
            data: { obtained: dto.obtained, max: dto.max },
          })
        : await tx.subjectResult.create({
            data: {
              semesterResultId: semesterResult.id,
              code: subject.code,
              name: subject.name,
              obtained: dto.obtained,
              max: dto.max,
            },
          });

      await tx.auditLog.create({
        data: {
          actorUserId: userId,
          action: 'FACULTY_MARKS_UPDATE',
          resource: 'SubjectResult',
          resourceId: saved.id,
          ipAddress,
          metadata: {
            studentRollNumber: student.rollNumber,
            section: student.section,
            semester: dto.semester,
            subjectCode: subject.code,
            previousObtained: existingSubjectResult?.obtained ?? null,
            nextObtained: saved.obtained,
            max: saved.max,
          },
        },
      });

      await tx.outboxEvent.create({
        data: {
          eventType: 'MARKS_UPDATED',
          payload: {
            studentRollNumber: student.rollNumber,
            section: student.section,
            semester: dto.semester,
            subjectCode: subject.code,
            obtained: saved.obtained,
            max: saved.max,
          },
        },
      });

      return saved;
    });
  }

  async getFacultyTimetable(userId: string) {
    const faculty = await this.prisma.facultyProfile.findUnique({
      where: { userId },
      include: {
        assignments: {
          include: { subject: true },
        },
      },
    });
    if (!faculty) {
      throw new NotFoundException('Faculty profile not found');
    }

    if (faculty.assignments.length === 0) {
      return { scheduleByDay: {} };
    }

    const slots = await this.prisma.timetableSlot.findMany({
      where: {
        OR: faculty.assignments.map((a) => ({
          section: a.section,
          subjectId: a.subjectId,
        })),
      },
      include: { subject: true },
      orderBy: [{ dayOfWeek: 'asc' }, { periodNumber: 'asc' }],
    });

    const scheduleByDay: Record<
      string,
      Array<{
        period: number;
        time: string;
        code: string;
        subject: string;
        section: string;
        room: string;
        type: string;
      }>
    > = {};

    for (const slot of slots) {
      if (!scheduleByDay[slot.dayOfWeek]) {
        scheduleByDay[slot.dayOfWeek] = [];
      }
      scheduleByDay[slot.dayOfWeek].push({
        period: slot.periodNumber,
        time: slot.timeRange,
        code: slot.subject.code,
        subject: slot.subject.name,
        section: slot.section,
        room: slot.room,
        type: slot.type,
      });
    }

    return { scheduleByDay };
  }

  async getCalendarEvents() {
    const events = await this.prisma.academicEvent.findMany({
      orderBy: { eventDate: 'asc' },
    });
    return { events };
  }

  async saveSessionAttendance(
    userId: string,
    dto: SaveSessionAttendanceDto,
    ipAddress?: string,
  ) {
    const { subject } = await this.verifyAssignment(
      userId,
      dto.section,
      dto.subjectCode,
    );

    const rollNumbers = dto.records.map((r) => r.studentRollNumber);
    const students = await this.prisma.studentProfile.findMany({
      where: {
        rollNumber: { in: rollNumbers },
        section: dto.section,
      },
    });
    const studentByRoll = new Map(students.map((s) => [s.rollNumber, s]));
    if (studentByRoll.size !== new Set(rollNumbers).size) {
      throw new ForbiddenException(
        'One or more students do not belong to the assigned section',
      );
    }

    const sessionKey =
      dto.date && dto.timeSlot
        ? `${dto.section}:${subject.code}:${dto.date}:${dto.timeSlot}`
        : null;

    return this.prisma.$transaction(async (tx) => {
      if (sessionKey) {
        // Serialize concurrent submissions for the exact same (section, subject, date, timeSlot)
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${sessionKey}))`;
        const duplicate = await tx.auditLog.findFirst({
          where: {
            action: 'FACULTY_SESSION_ATTENDANCE_SAVE',
            resourceId: `${dto.section}:${subject.code}`,
            metadata: { path: ['sessionKey'], equals: sessionKey },
          },
          select: { id: true },
        });
        if (duplicate) {
          throw new ConflictException(
            `Attendance for ${dto.section} ${subject.code} (${dto.date} ${dto.timeSlot}) has already been recorded`,
          );
        }
      }

      const updatedRecords = [];
      for (const rec of dto.records) {
        const student = studentByRoll.get(rec.studentRollNumber)!;
        const existing = await tx.attendanceSummary.findUnique({
          where: {
            studentId_subjectId: {
              studentId: student.id,
              subjectId: subject.id,
            },
          },
        });
        const total = (existing?.total ?? 0) + 1;
        const present =
          (existing?.present ?? 0) + (rec.status === 'PRESENT' ? 1 : 0);
        const absent =
          (existing?.absent ?? 0) + (rec.status === 'ABSENT' ? 1 : 0);

        const saved = await tx.attendanceSummary.upsert({
          where: {
            studentId_subjectId: {
              studentId: student.id,
              subjectId: subject.id,
            },
          },
          update: { total, present, absent, verified: true },
          create: {
            studentId: student.id,
            subjectId: subject.id,
            total,
            present,
            absent,
            verified: true,
          },
        });
        updatedRecords.push({
          rollNumber: student.rollNumber,
          total: saved.total,
          present: saved.present,
          absent: saved.absent,
        });
      }

      await tx.auditLog.create({
        data: {
          actorUserId: userId,
          action: 'FACULTY_SESSION_ATTENDANCE_SAVE',
          resource: 'AttendanceSummary',
          resourceId: `${dto.section}:${subject.code}`,
          ipAddress,
          metadata: {
            section: dto.section,
            subjectCode: subject.code,
            date: dto.date ?? null,
            timeSlot: dto.timeSlot ?? null,
            sessionKey,
            count: updatedRecords.length,
          },
        },
      });

      await tx.outboxEvent.create({
        data: {
          eventType: 'ATTENDANCE_SESSION_SAVED',
          payload: {
            section: dto.section,
            subjectCode: subject.code,
            count: updatedRecords.length,
          },
        },
      });

      return {
        section: dto.section,
        subjectCode: subject.code,
        updatedCount: updatedRecords.length,
        records: updatedRecords,
      };
    });
  }
}
