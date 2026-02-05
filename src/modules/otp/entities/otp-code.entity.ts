import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    CreateDateColumn,
    Index,
  } from 'typeorm';
  import { User } from '../../users/entities/user.entity';
  
  export enum OtpChannel {
    EMAIL = 'email',
    SMS = 'sms',
  }
  
  @Entity('otp_codes')
  @Index(['user', 'expiresAt'])
  export class OtpCode {
    @PrimaryGeneratedColumn('uuid')
    id: string;
  
    @ManyToOne(() => User, (user) => user.otps, { onDelete: 'CASCADE' })
    user: User;
  
    @Column({ type: 'enum', enum: OtpChannel })
    channel: OtpChannel;
  
    @Column({ name: 'code_hash' })
    codeHash: string;
  
    @Index()
    @Column({ name: 'expires_at', type: 'timestamp' })
    expiresAt: Date;
  
    @Column({ name: 'used_at', type: 'timestamp', nullable: true })
    usedAt: Date | null;
  
    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;
  }