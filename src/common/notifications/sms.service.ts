import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Twilio from 'twilio';

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);
  private readonly client: Twilio.Twilio | null;
  private readonly fromNumber?: string;

  constructor(private readonly configService: ConfigService) {
    const accountSid = this.configService.get<string>('TWILIO_ACCOUNT_SID');
    const authToken = this.configService.get<string>('TWILIO_AUTH_TOKEN');
    this.fromNumber = this.configService.get<string>('TWILIO_PHONE_NUMBER') || undefined;

    if (accountSid && authToken) {
      this.client = Twilio(accountSid, authToken);
    } else {
      this.client = null;
      this.logger.warn('Twilio credentials not set; skipping SMS send.');
    }
  }

  async sendOtp(to: string, otp: string) {
    if (!this.client || !this.fromNumber) {
      this.logger.warn('Twilio not configured; skipping SMS send.');
      return;
    }

    await this.client.messages.create({
      from: this.fromNumber,
      to,
      body: `Your OTP is ${otp}`,
    });
  }
}
