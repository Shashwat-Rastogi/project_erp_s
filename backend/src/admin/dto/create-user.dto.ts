import { Role } from '@prisma/client';
import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password!: string;

  @IsEnum(Role)
  role!: Role;

  @IsString()
  @MinLength(2)
  @MaxLength(120)
  fullName!: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  rollNumber?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  section?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  labGroup?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  electiveCode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(16)
  semester?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  session?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  classroom?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  employeeCode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  department?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  departmentScope?: string;
}
