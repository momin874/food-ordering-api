import { IsEmail, IsOptional, IsString, Length, ValidateIf } from 'class-validator';

export class VerifyOtpDto {
  @IsOptional()
  @IsEmail()
  @ValidateIf((o) => !o.phone)
  email?: string;

  @IsOptional()
  @IsString()
  @ValidateIf((o) => !o.email)
  phone?: string;

  @IsString()
  @Length(6, 6)
  otp: string;
}
