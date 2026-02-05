import { IsUUID } from 'class-validator';

export class RemoveUserDto {
  @IsUUID()
  id: string;
}