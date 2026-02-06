import { IsEmail, IsOptional, IsString, MinLength, ValidateIf } from 'class-validator';

export class SignupDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsEmail()
  @ValidateIf((o) => !o.phone)
  email?: string;

  @IsOptional()
  @IsString()
  @ValidateIf((o) => !o.email)
  phone?: string;

  @IsString()
  @MinLength(6)
  password: string;
}