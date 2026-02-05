  import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    Index,
  } from 'typeorm';
  import { Order } from './order.entity';
  import { Product } from '../../products/entities/product.entity';
  import { ProductVariant } from '../../products/entities/product-variant.entity';
  
  @Entity('order_items')
  @Index(['order'])
  export class OrderItem {
    @PrimaryGeneratedColumn('uuid')
    id: string;
  
    @ManyToOne(() => Order, (order) => order.items, { onDelete: 'CASCADE' })
    order: Order;
  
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