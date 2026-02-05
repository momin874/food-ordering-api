import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
  } from 'typeorm';
  import { Product } from './product.entity';
  
  @Entity('product_variants')
  @Index(['product', 'isActive'])
  export class ProductVariant {
    @PrimaryGeneratedColumn('uuid')
    id: string;
  
    @ManyToOne(() => Product, (product) => product.variants, { onDelete: 'CASCADE' })
    product: Product;
  
    @Column({ length: 80 })
    label: string;
  
    @Column({ type: 'numeric', precision: 10, scale: 2 })
    price: string;
  
  
    @Column({ name: 'is_active', default: true })
    isActive: boolean;
  
    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;
  
    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
  }