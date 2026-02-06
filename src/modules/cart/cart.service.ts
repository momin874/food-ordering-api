import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart, CartStatus } from './entities/cart.entity';
import { CartItem } from './entities/cart-item.entity';
import { Product } from '../products/entities/product.entity';
import { ProductVariant } from '../products/entities/product-variant.entity';
import { User } from '../users/entities/user.entity';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart) private readonly cartRepo: Repository<Cart>,
    @InjectRepository(CartItem) private readonly cartItemRepo: Repository<CartItem>,
    @InjectRepository(Product) private readonly productRepo: Repository<Product>,
    @InjectRepository(ProductVariant) private readonly variantRepo: Repository<ProductVariant>,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
  ) {}

  async getCart(userId: string) {
    const cart = await this.cartRepo.findOne({
      where: { user: { id: userId }, status: CartStatus.ACTIVE },
      relations: ['items', 'items.product', 'items.variant'],
    });
    return cart ?? { items: [], total: '0.00' };
  }

  async addItem(userId: string, dto: AddCartItemDto) {
    const cart = await this.getOrCreateActiveCart(userId);
    const product = await this.productRepo.findOne({ where: { id: dto.productId } });
    if (!product) throw new NotFoundException('Product not found');

    const variant = await this.variantRepo.findOne({
      where: { id: dto.variantId },
      relations: ['product'],
    });
    if (!variant) throw new NotFoundException('Variant not found');
    if (variant.product.id !== product.id) {
      throw new BadRequestException('Variant does not belong to product');
    }

    const existing = await this.cartItemRepo.findOne({
      where: {
        cart: { id: cart.id },
        product: { id: product.id },
        variant: { id: variant.id },
      },
    });

    const unitPrice = variant.price;
    const quantity = dto.quantity;
    if (existing) {
      existing.quantity += quantity;
      existing.unitPrice = unitPrice;
      existing.lineTotal = this.calcLineTotal(existing.quantity, unitPrice);
      await this.cartItemRepo.save(existing);
    } else {
      const item = this.cartItemRepo.create({
        cart,
        product,
        variant,
        quantity,
        unitPrice,
        lineTotal: this.calcLineTotal(quantity, unitPrice),
      });
      await this.cartItemRepo.save(item);
    }

    await this.recalculateTotal(cart.id);
    return this.getCart(userId);
  }

  async updateItem(userId: string, itemId: string, dto: UpdateCartItemDto) {
    const cart = await this.getOrCreateActiveCart(userId);
    const item = await this.cartItemRepo.findOne({
      where: { id: itemId, cart: { id: cart.id } },
      relations: ['variant'],
    });
    if (!item) throw new NotFoundException('Cart item not found');

    item.quantity = dto.quantity;
    item.unitPrice = item.variant.price;
    item.lineTotal = this.calcLineTotal(item.quantity, item.unitPrice);
    await this.cartItemRepo.save(item);

    await this.recalculateTotal(cart.id);
    return this.getCart(userId);
  }

  async removeItem(userId: string, itemId: string) {
    const cart = await this.getOrCreateActiveCart(userId);
    const item = await this.cartItemRepo.findOne({
      where: { id: itemId, cart: { id: cart.id } },
    });
    if (!item) throw new NotFoundException('Cart item not found');

    await this.cartItemRepo.delete(item.id);
    await this.recalculateTotal(cart.id);
    return this.getCart(userId);
  }

  async clearCart(userId: string) {
    const cart = await this.getOrCreateActiveCart(userId);
    await this.cartItemRepo.delete({ cart: { id: cart.id } });
    await this.cartRepo.update(cart.id, { total: '0.00' });
    return this.getCart(userId);
  }

  private async getOrCreateActiveCart(userId: string) {
    let cart = await this.cartRepo.findOne({
      where: { user: { id: userId }, status: CartStatus.ACTIVE },
    });
    if (cart) return cart;

    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    cart = this.cartRepo.create({ user, status: CartStatus.ACTIVE, total: '0.00' });
    return this.cartRepo.save(cart);
  }

  private async recalculateTotal(cartId: string) {
    const items = await this.cartItemRepo.find({
      where: { cart: { id: cartId } },
    });
    const total = items.reduce((sum, item) => sum + parseFloat(item.lineTotal), 0);
    await this.cartRepo.update(cartId, { total: total.toFixed(2) });
  }

  private calcLineTotal(quantity: number, unitPrice: string) {
    return (quantity * parseFloat(unitPrice)).toFixed(2);
  }
}
