  import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    OneToMany,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
  } from 'typeorm';
  import { ProductVariant } from './product-variant.entity';
  
  @Entity('products')
  @Index(['isActive'])
  export class Product {
    @PrimaryGeneratedColumn('uuid')
    id: string;
  
    @Column({ length: 160 })
    name: string;
  
    @Column({ type: 'text', nullable: true })
    description: string | null;
  
    @Column({ name: 'is_active', default: true })
    isActive: boolean;
  
    @OneToMany(() => ProductVariant, (variant) => variant.product)
    variants: ProductVariant[];
  
    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;
  
    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
  }