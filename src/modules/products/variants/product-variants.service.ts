import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../entities/product.entity';
import { ProductVariant } from '../entities/product-variant.entity';
import { CreateVariantDto } from './dto/create-variant.dto';
import { UpdateVariantDto } from './dto/update-variant.dto';

@Injectable()
export class ProductVariantsService {
  constructor(
    @InjectRepository(ProductVariant) private readonly variantRepo: Repository<ProductVariant>,
    @InjectRepository(Product) private readonly productRepo: Repository<Product>,
  ) {}

  async create(productId: string, dto: CreateVariantDto) {
    const product = await this.productRepo.findOne({ where: { id: productId } });
    if (!product) throw new NotFoundException('Product not found');

    const variant = this.variantRepo.create({
      ...dto,
      product,
    });
    return this.variantRepo.save(variant);
  }

  async findByProduct(productId: string) {
    return this.variantRepo.find({
      where: { product: { id: productId } },
    });
  }

  async findOne(id: string) {
    const variant = await this.variantRepo.findOne({ where: { id } });
    if (!variant) throw new NotFoundException('Variant not found');
    return variant;
  }

  async update(id: string, dto: UpdateVariantDto) {
    const variant = await this.findOne(id);
    Object.assign(variant, dto);
    return this.variantRepo.save(variant);
  }

  async remove(id: string) {
    await this.variantRepo.delete(id);
    return { deleted: true };
  }
}