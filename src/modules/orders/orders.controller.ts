import { Body, Controller, Get, Param, Post, Req, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import crypto from 'crypto';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrdersQueue } from '../../jobs/queues/orders.queue';

@Controller('orders')
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly ordersQueue: OrdersQueue,
  ) {}

  @Post()
  async placeOrder(@Req() req: Request, @Body() dto: CreateOrderDto) {
    const userId = this.getUserId(req);
    await this.ordersService.assertCartReady(userId);
    const requestId = crypto.randomUUID();
    await this.ordersQueue.enqueueCreateOrder({
      requestId,
      userId,
      paymentType: dto.paymentType,
    });
    return { status: 'queued', requestId };
  }

  @Get()
  listOrders(@Req() req: Request) {
    return this.ordersService.listOrders(this.getUserId(req));
  }

  @Get(':id')
  getOrder(@Req() req: Request, @Param('id') id: string) {
    return this.ordersService.getOrder(this.getUserId(req), id);
  }

  private getUserId(req: Request) {
    const user = (req as any).user;
    if (!user?.sub) {
      throw new UnauthorizedException('Missing user');
    }
    return user.sub as string;
  }
}
