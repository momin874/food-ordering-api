import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly transporter: nodemailer.Transporter;
  private readonly fromEmail?: string;

  constructor(private readonly configService: ConfigService) {
    this.fromEmail = this.configService.get<string>('BREVO_FROM_EMAIL') || undefined;
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('BREVO_SMTP_HOST'),
      port: this.configService.get<number>('BREVO_SMTP_PORT') ?? 587,
      secure: false,
      auth: {
        user: this.configService.get<string>('BREVO_SMTP_USER'),
        pass: this.configService.get<string>('BREVO_SMTP_PASS'),
      },
    });
  }

  async sendOtp(to: string, otp: string) {
    if (!this.fromEmail) {
      this.logger.warn('BREVO_FROM_EMAIL not set; skipping email send.');
      return;
    }

    await this.transporter.sendMail({
      to,
      from: this.fromEmail,
      subject: 'Your OTP Code',
      text: `Your OTP is ${otp}`,
    });
  }
}
