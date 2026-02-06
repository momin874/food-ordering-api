import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { ProductVariantsService } from './product-variants.service';
import { CreateVariantDto } from './dto/create-variant.dto';
import { UpdateVariantDto } from './dto/update-variant.dto';
import { Roles } from '../../../common/auth/roles.decorator';
import { RolesGuard } from '../../../common/auth/roles.guard';

@Controller('products')
export class ProductVariantsController {
  constructor(private readonly service: ProductVariantsService) {}

  @Post(':productId/variants')
  @UseGuards(RolesGuard)
  @Roles('admin')
  create(@Param('productId') productId: string, @Body() dto: CreateVariantDto) {
    return this.service.create(productId, dto);
  }

  @Get(':productId/variants')
  findByProduct(@Param('productId') productId: string) {
    return this.service.findByProduct(productId);
  }

  @Get('variants/:id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch('variants/:id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  update(@Param('id') id: string, @Body() dto: UpdateVariantDto) {
    return this.service.update(id, dto);
  }

  @Delete('variants/:id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}