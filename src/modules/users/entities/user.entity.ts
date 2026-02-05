import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    OneToMany,
  } from 'typeorm';
  import { OtpCode } from '../../otp/entities/otp-code.entity';
  import { Cart } from '../../cart/entities/cart.entity';
  import { Order } from '../../orders/entities/order.entity';
  
  @Entity('users')
  export class User {
    @PrimaryGeneratedColumn('uuid')
    id: string;
  
    @Column({ length: 120 })
    name: string;
  
    @Column({ length: 160, unique: true, nullable: true })
    email: string | null;
  
    @Column({ length: 20, unique: true, nullable: true })
    phone: string | null;
  
    @Column({ name: 'password_hash', nullable: true })
    passwordHash: string | null;
  
    @OneToMany(() => OtpCode, (otp) => otp.user)
    otps: OtpCode[];
  
    @OneToMany(() => Cart, (cart) => cart.user)
    carts: Cart[];
  
    @OneToMany(() => Order, (order) => order.user)
    orders: Order[];
  
    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;
  
    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
  }