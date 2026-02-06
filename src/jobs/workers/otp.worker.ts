import { Injectable } from '@nestjs/common';
import { RabbitSubscribe } from '@golevelup/nestjs-rabbitmq';
import { EmailService } from '../../common/notifications/email.service';
import { SmsService } from '../../common/notifications/sms.service';
import type { OtpSendPayload } from '../queues/otp.queue';

@Injectable()
export class OtpWorker {
  constructor(
    private readonly emailService: EmailService,
    private readonly smsService: SmsService,
  ) {}

  @RabbitSubscribe({
    exchange: process.env.RABBITMQ_EXCHANGE || 'otp.exchange',
    routingKey: process.env.RABBITMQ_QUEUE || 'otp.send',
    queue: process.env.RABBITMQ_QUEUE || 'otp.send',
  })
  async handleSendOtp(payload: OtpSendPayload) {
    const { email, phone, otp } = payload;
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/34d99776-93ee-42b1-a9a1-026c72f6f285',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'otp.worker.ts:20',message:'Otp worker received payload',data:{hasEmail:!!email,hasPhone:!!phone,hasOtp:!!otp},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'H3'})}).catch(()=>{});
    // #endregion
    if (email) {
      await this.emailService.sendOtp(email, otp);
    }
    if (phone) {
      await this.smsService.sendOtp(phone, otp);
    }
  }
}
