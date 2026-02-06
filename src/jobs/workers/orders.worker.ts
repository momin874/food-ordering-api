import { Injectable } from '@nestjs/common';
import { RabbitSubscribe } from '@golevelup/nestjs-rabbitmq';
import { OrdersService } from '../../modules/orders/orders.service';
import type { CreateOrderPayload } from '../queues/orders.queue';

@Injectable()
export class OrdersWorker {
  constructor(private readonly ordersService: OrdersService) {}

  @RabbitSubscribe({
    exchange: process.env.RABBITMQ_EXCHANGE || 'otp.exchange',
    routingKey: 'orders.create',
    queue: 'orders.create',
  })
  async handleCreateOrder(payload: CreateOrderPayload) {
    await this.ordersService.placeOrder(payload.userId, payload.paymentType, payload.requestId);
  }
}
