  import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    OneToMany,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
  } from 'typeorm';
  import { User } from '../../users/entities/user.entity';
  import { CartItem } from './cart-item.entity';
  
  export enum CartStatus {
    ACTIVE = 'active',
    ABANDONED = 'abandoned',
    CHECKED_OUT = 'checked_out',
  }
  
  @Entity('carts')
  @Index(['user', 'status'])
  export class Cart {
    @PrimaryGeneratedColumn('uuid')
    id: string;
  
    @ManyToOne(() => User, (user) => user.carts, { onDelete: 'CASCADE' })
    user: User;
  
    @Column({ type: 'enum', enum: CartStatus, default: CartStatus.ACTIVE })
    status: CartStatus;
  
    @Column({ type: 'numeric', precision: 10, scale: 2, default: 0 })
    total: string;
  
    @OneToMany(() => CartItem, (item) => item.cart, { cascade: true })
    items: CartItem[];
  
    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;
  
    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
  }