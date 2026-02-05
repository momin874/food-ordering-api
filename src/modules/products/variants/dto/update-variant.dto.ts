import { IsBoolean, IsNumberString, IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateVariantDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  label: string;

  @IsOptional()
  @IsNumberString()
  price: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}