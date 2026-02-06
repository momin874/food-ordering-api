import { IsEnum } from 'class-validator';
import { PaymentType } from '../entities/order.entity';

export class CreateOrderDto {
  @IsEnum(PaymentType)
  paymentType: PaymentType;
}
