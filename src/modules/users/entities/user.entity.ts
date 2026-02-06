import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Cart } from '../../cart/entities/cart.entity';
import { Order } from '../../orders/entities/order.entity';

export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
}
  
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  
  @Column({ length: 120 })
  name: string;
  
  @Column({ type: 'varchar', length: 160, unique: true, nullable: true })
  email: string | null;
  
  @Column({ type: 'varchar', length: 20, unique: true, nullable: true })
  phone: string | null;
  
  @Column({ type: 'varchar', name: 'password_hash', nullable: true })
  passwordHash: string | null;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
  role: UserRole;
  
  @OneToMany(() => Cart, (cart) => cart.user)
  carts: Cart[];
  
  @OneToMany(() => Order, (order) => order.user)
  orders: Order[];
  
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
  
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}