import { Injectable } from '@nestjs/common';
import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import { ConfigService } from '@nestjs/config';
import { PaymentType } from '../../modules/orders/entities/order.entity';

export interface CreateOrderPayload {
  requestId: string;
  userId: string;
  paymentType: PaymentType;
}

@Injectable()
export class OrdersQueue {
  private readonly exchange: string;
  private readonly routingKey: string;

  constructor(
    private readonly amqpConnection: AmqpConnection,
    private readonly configService: ConfigService,
  ) {
    this.exchange = this.configService.get<string>('RABBITMQ_EXCHANGE') || 'otp.exchange';
    this.routingKey = 'orders.create';
  }

  async enqueueCreateOrder(payload: CreateOrderPayload) {
    await this.amqpConnection.publish(this.exchange, this.routingKey, payload);
  }
}
