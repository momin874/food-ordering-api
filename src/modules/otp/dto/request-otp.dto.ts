import { IsEmail, IsOptional, IsString, ValidateIf } from 'class-validator';

export class RequestOtpDto {
  @IsOptional()
  @IsEmail()
  @ValidateIf((o) => !o.phone)
  email?: string;

  @IsOptional()
  @IsString()
  @ValidateIf((o) => !o.email)
  phone?: string;
}
