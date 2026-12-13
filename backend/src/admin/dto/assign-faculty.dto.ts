import { IsString, MaxLength, MinLength } from 'class-validator';

export class AssignFacultyDto {
  @IsString()
  @MinLength(1)
  @MaxLength(32)
  employeeCode!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(32)
  subjectCode!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(32)
  section!: string;
}
