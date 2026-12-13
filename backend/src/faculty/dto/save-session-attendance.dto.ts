import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class SessionAttendanceRecordDto {
  @IsString()
  @MinLength(1)
  @MaxLength(32)
  studentRollNumber!: string;

  @IsIn(['PRESENT', 'ABSENT'])
  status!: 'PRESENT' | 'ABSENT';
}

export class SaveSessionAttendanceDto {
  @IsString()
  @MinLength(1)
  @MaxLength(32)
  section!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(32)
  subjectCode!: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  date?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  timeSlot?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => SessionAttendanceRecordDto)
  records!: SessionAttendanceRecordDto[];
}
