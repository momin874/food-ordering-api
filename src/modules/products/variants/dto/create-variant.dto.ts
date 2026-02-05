import { IsBoolean, IsNumberString, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateVariantDto {
  @IsString()
  @MinLength(1)
  label: string;

  @IsNumberString()
  price: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}