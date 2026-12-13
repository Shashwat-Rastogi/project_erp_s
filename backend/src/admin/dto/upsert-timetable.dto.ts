import { ClassType } from '@prisma/client';
import {
  IsEnum,
  IsIn,
  IsInt,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

const VALID_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export class UpsertTimetableDto {
  @IsString()
  @MinLength(1)
  @MaxLength(32)
  section!: string;

  @IsIn(VALID_DAYS)
  dayOfWeek!: string;

  @IsInt()
  @Min(1)
  @Max(8)
  periodNumber!: number;

  @IsString()
  @MinLength(3)
  @MaxLength(32)
  timeRange!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(32)
  subjectCode!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  facultyName!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(32)
  room!: string;

  @IsEnum(ClassType)
  type!: ClassType;
}
