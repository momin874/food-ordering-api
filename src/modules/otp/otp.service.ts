import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import crypto from 'crypto';
import { RedisService } from '../../common/redis/redis.service';
import { OtpQueue } from '../../jobs/queues/otp.queue';
import { RequestOtpDto } from './dto/request-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { User } from '../users/entities/user.entity';
import { AuthService } from '../auth/auth.service';

@Injectable()
export class OtpService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    private readonly redisService: RedisService,
    private readonly otpQueue: OtpQueue,
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
  ) {}

  async requestOtp(dto: RequestOtpDto) {
    const { email, phone } = dto;
    if (!email && !phone) {
      throw new BadRequestException('Email or phone is required');
    }

    const user = await this.findUserByContact(email, phone);
    const otp = this.generateOtp();
    const otpHash = this.hashOtp(otp);
    const ttlSeconds = this.configService.get<number>('OTP_TTL_SECONDS') ?? 300;

    if (email && user.email) {
      await this.redisService.set(this.getEmailKey(user.email), otpHash, ttlSeconds);
    }

    if (phone && user.phone) {
      await this.redisService.set(this.getPhoneKey(user.phone), otpHash, ttlSeconds);
    }

    await this.otpQueue.enqueueSendOtp({
      email: email ? user.email ?? undefined : undefined,
      phone: phone ? user.phone ?? undefined : undefined,
      otp,
    });

    return { message: 'OTP sent', userId: user.id };
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const { email, phone, otp } = dto;
    if (!email && !phone) {
      throw new BadRequestException('Email or phone is required');
    }

    const user = await this.findUserByContact(email, phone);
    const otpHash = this.hashOtp(otp);

    if (email && user.email) {
      const stored = await this.redisService.get(this.getEmailKey(user.email));
      if (!stored || stored !== otpHash) {
        throw new UnauthorizedException('Invalid or expired OTP');
      }
    }

    if (phone && user.phone) {
      const stored = await this.redisService.get(this.getPhoneKey(user.phone));
      if (!stored || stored !== otpHash) {
        throw new UnauthorizedException('Invalid or expired OTP');
      }
    }

    if (email && user.email) {
      await this.redisService.del(this.getEmailKey(user.email));
    }
    if (phone && user.phone) {
      await this.redisService.del(this.getPhoneKey(user.phone));
    }

    return this.authService.issueTokens(user);
  }

  private async findUserByContact(email?: string, phone?: string) {
    if (email) {
      const normalizedEmail = email.trim().toLowerCase();
      const user = await this.usersRepo.findOne({ where: { email: normalizedEmail } });
      if (!user) {
        throw new BadRequestException('User not found for provided email');
      }
      if (phone && user.phone !== phone.trim()) {
        throw new BadRequestException('Email and phone do not match the same user');
      }
      return user;
    }

    if (phone) {
      const normalizedPhone = phone.trim();
      const user = await this.usersRepo.findOne({ where: { phone: normalizedPhone } });
      if (!user) {
        throw new BadRequestException('User not found for provided phone');
      }
      return user;
    }

    throw new BadRequestException('Email or phone is required');
  }

  private generateOtp() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  private hashOtp(otp: string) {
    return crypto.createHash('sha256').update(otp).digest('hex');
  }

  private getEmailKey(email: string) {
    return `otp:email:${email.trim().toLowerCase()}`;
  }

  private getPhoneKey(phone: string) {
    return `otp:phone:${phone.trim()}`;
  }
}
