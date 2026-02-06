import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { CartService } from './cart.service';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart(@Req() req: Request) {
    return this.cartService.getCart(this.getUserId(req));
  }

  @Post('items')
  addItem(@Req() req: Request, @Body() dto: AddCartItemDto) {
    return this.cartService.addItem(this.getUserId(req), dto);
  }

  @Patch('items/:itemId')
  updateItem(
    @Req() req: Request,
    @Param('itemId') itemId: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateItem(this.getUserId(req), itemId, dto);
  }

  @Delete('items/:itemId')
  removeItem(@Req() req: Request, @Param('itemId') itemId: string) {
    return this.cartService.removeItem(this.getUserId(req), itemId);
  }

  @Delete('clear')
  clearCart(@Req() req: Request) {
    return this.cartService.clearCart(this.getUserId(req));
  }

  private getUserId(req: Request) {
    const user = (req as any).user;
    if (!user?.sub) {
      throw new UnauthorizedException('Missing user');
    }
    return user.sub as string;
  }
}
