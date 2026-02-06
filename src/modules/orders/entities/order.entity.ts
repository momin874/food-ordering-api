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
  import { OrderItem } from './order-item.entity';
  
  export enum PaymentType {
    CASH = 'cash',
    CARD = 'card',
    WALLET = 'wallet',
  }
  
  export enum OrderStatus {
    PENDING = 'pending',
    PAID = 'paid',
    FAILED = 'failed',
    CANCELLED = 'cancelled',
  }
  
  @Entity('orders')
  @Index(['user', 'createdAt'])
  export class Order {
    @PrimaryGeneratedColumn('uuid')
    id: string;
  
    @Index({ unique: true })
    @Column({ name: 'order_id', length: 32 })
    orderId: string;
  
  @Index({ unique: true })
  @Column({ name: 'request_id', type: 'varchar', length: 36, nullable: true })
  requestId: string | null;

    @ManyToOne(() => User, (user) => user.orders, { onDelete: 'RESTRICT' })
    user: User;
  
    @Column({ type: 'numeric', precision: 10, scale: 2 })
    total: string;
  
    @Column({ name: 'payment_type', type: 'enum', enum: PaymentType })
    paymentType: PaymentType;
  
    @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.PENDING })
    status: OrderStatus;
  
    @OneToMany(() => OrderItem, (item) => item.order, { cascade: true })
    items: OrderItem[];
  
    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;
  
    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
  }