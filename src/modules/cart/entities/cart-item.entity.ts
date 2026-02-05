  import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    Unique,
    Index,
  } from 'typeorm';
  import { Cart } from './cart.entity';
  import { Product } from '../../products/entities/product.entity';
  import { ProductVariant } from '../../products/entities/product-variant.entity';
  
  @Entity('cart_items')
  @Unique(['cart', 'product', 'variant'])
  @Index(['cart'])
  export class CartItem {
    @PrimaryGeneratedColumn('uuid')
    id: string;
  
    @ManyToOne(() => Cart, (cart) => cart.items, { onDelete: 'CASCADE' })
    cart: Cart;
  
    @ManyToOne(() => Product, { onDelete: 'RESTRICT' })
    product: Product;
  
    @ManyToOne(() => ProductVariant, { onDelete: 'RESTRICT' })
    variant: ProductVariant;
  
    @Column({ type: 'int' })
    quantity: number;
  
    @Column({ name: 'unit_price', type: 'numeric', precision: 10, scale: 2 })
    unitPrice: string;
  
    @Column({ name: 'line_total', type: 'numeric', precision: 10, scale: 2 })
    lineTotal: string;
  }