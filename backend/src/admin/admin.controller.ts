import { Body, Controller, Get, Param, Patch, Post, Put, Query, Req } from '@nestjs/common';
import { Role } from '@prisma/client';
import { Request } from 'express';
import {
  CurrentUser,
  SessionUser,
} from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { AdminService } from './admin.service';
import { AssignFacultyDto } from './dto/assign-faculty.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { ListUsersQueryDto } from './dto/list-users-query.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import { UpsertTimetableDto } from './dto/upsert-timetable.dto';

@Controller('admin')
@Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.DEPARTMENT_ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('audit-logs')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  getAuditLogs(
    @Query('limit') limit?: string,
    @Query('action') action?: string,
    @Query('resource') resource?: string,
  ) {
    const parsed = limit ? Number.parseInt(limit, 10) : 50;
    return this.adminService.getAuditLogs(
      Number.isNaN(parsed) ? 50 : parsed,
      action,
      resource,
    );
  }

  @Get('users')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  listUsers(@Query() query: ListUsersQueryDto) {
    return this.adminService.listUsers(query);
  }

  @Get('faculty-assignments')
  listFacultyAssignments(
    @CurrentUser() user: SessionUser,
    @Query('section') section?: string,
  ) {
    return this.adminService.listFacultyAssignments(section, user);
  }

  @Post('users')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  createUser(
    @CurrentUser() user: SessionUser,
    @Body() dto: CreateUserDto,
    @Req() req: Request,
  ) {
    return this.adminService.createUser(user.userId, dto, req.ip);
  }

  @Patch('users/:id/status')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  updateUserStatus(
    @CurrentUser() user: SessionUser,
    @Param('id') id: string,
    @Body() dto: UpdateUserStatusDto,
    @Req() req: Request,
  ) {
    return this.adminService.updateUserStatus(user.userId, id, dto, req.ip);
  }

  @Post('faculty-assignments')
  assignFaculty(
    @CurrentUser() user: SessionUser,
    @Body() dto: AssignFacultyDto,
    @Req() req: Request,
  ) {
    return this.adminService.assignFaculty(user, dto, req.ip);
  }

  @Put('timetable')
  upsertTimetable(
    @CurrentUser() user: SessionUser,
    @Body() dto: UpsertTimetableDto,
    @Req() req: Request,
  ) {
    return this.adminService.upsertTimetableSlot(user, dto, req.ip);
  }
}
