import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import crypto from 'crypto';
import { Order, OrderStatus, PaymentType } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { Cart, CartStatus } from '../cart/entities/cart.entity';
import { CartItem } from '../cart/entities/cart-item.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private readonly orderRepo: Repository<Order>,
    @InjectRepository(OrderItem) private readonly orderItemRepo: Repository<OrderItem>,
    @InjectRepository(Cart) private readonly cartRepo: Repository<Cart>,
    @InjectRepository(CartItem) private readonly cartItemRepo: Repository<CartItem>,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
  ) {}

  async assertCartReady(userId: string) {
    const cart = await this.cartRepo.findOne({
      where: { user: { id: userId }, status: CartStatus.ACTIVE },
      relations: ['items'],
    });
    if (!cart) throw new NotFoundException('Active cart not found');
    if (!cart.items?.length) throw new BadRequestException('Cart is empty');
  }

  async placeOrder(userId: string, paymentType: PaymentType, requestId: string) {
    const existing = await this.orderRepo.findOne({ where: { requestId } });
    if (existing) return existing;

    const cart = await this.cartRepo.findOne({
      where: { user: { id: userId }, status: CartStatus.ACTIVE },
      relations: ['items', 'items.product', 'items.variant'],
    });
    if (!cart) throw new NotFoundException('Active cart not found');
    if (!cart.items?.length) throw new BadRequestException('Cart is empty');

    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    return this.orderRepo.manager.transaction(async (manager) => {
      const orderId = await this.generateOrderId(manager.getRepository(Order));
      const order = manager.create(Order, {
        orderId,
        requestId,
        user,
        total: cart.total,
        paymentType,
        status: OrderStatus.PENDING,
        items: cart.items.map((item) =>
          manager.create(OrderItem, {
            product: item.product,
            variant: item.variant,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            lineTotal: item.lineTotal,
          }),
        ),
      });

      const saved = await manager.save(order);
      await manager.update(Cart, cart.id, { status: CartStatus.CHECKED_OUT });
      await manager.delete(CartItem, { cart: { id: cart.id } });
      await manager.update(Cart, cart.id, { total: '0.00' });

      return saved;
    });
  }

  async listOrders(userId: string) {
    return this.orderRepo.find({
      where: { user: { id: userId } },
      relations: ['items', 'items.product', 'items.variant'],
      order: { createdAt: 'DESC' },
    });
  }

  async getOrder(userId: string, orderId: string) {
    const order = await this.orderRepo.findOne({
      where: { id: orderId, user: { id: userId } },
      relations: ['items', 'items.product', 'items.variant'],
    });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  private async generateOrderId(orderRepo: Repository<Order>) {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const orderId = crypto.randomBytes(16).toString('hex');
      const exists = await orderRepo.findOne({ where: { orderId } });
      if (!exists) return orderId;
    }
    throw new BadRequestException('Unable to generate unique order id');
  }
}
