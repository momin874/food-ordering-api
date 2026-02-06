import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OtpService } from './otp.service';
import { OtpController } from './otp.controller';
import { RedisModule } from '../../common/redis/redis.module';
import { JobsModule } from '../../jobs/jobs.module';
import { User } from '../users/entities/user.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    ConfigModule,
    RedisModule,
    JobsModule,
    AuthModule,
    TypeOrmModule.forFeature([User]),
  ],
  providers: [OtpService],
  controllers: [OtpController],
})
export class OtpModule {}
