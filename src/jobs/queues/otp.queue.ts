import { Injectable } from '@nestjs/common';
import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import { ConfigService } from '@nestjs/config';

export interface OtpSendPayload {
  email?: string;
  phone?: string;
  otp: string;
}

@Injectable()
export class OtpQueue {
  private readonly exchange: string;
  private readonly routingKey: string;

  constructor(
    private readonly amqpConnection: AmqpConnection,
    private readonly configService: ConfigService,
  ) {
    this.exchange = this.configService.get<string>('RABBITMQ_EXCHANGE') || 'otp.exchange';
    this.routingKey = this.configService.get<string>('RABBITMQ_QUEUE') || 'otp.send';
  }

  async enqueueSendOtp(payload: OtpSendPayload) {
    await this.amqpConnection.publish(this.exchange, this.routingKey, payload);
  }
}
