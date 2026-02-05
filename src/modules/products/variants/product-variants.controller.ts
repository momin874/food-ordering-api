import { Controller, Get, Post, Patch, Delete, Param, Body } from '@nestjs/common';
import { ProductVariantsService } from './product-variants.service';
import { CreateVariantDto } from './dto/create-variant.dto';
import { UpdateVariantDto } from './dto/update-variant.dto';

@Controller('products')
export class ProductVariantsController {
  constructor(private readonly service: ProductVariantsService) {}

  @Post(':productId/variants')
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
  update(@Param('id') id: string, @Body() dto: UpdateVariantDto) {
    return this.service.update(id, dto);
  }

  @Delete('variants/:id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}