import { forwardRef, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { RabbitMQModule } from '@golevelup/nestjs-rabbitmq';
import { NotificationsModule } from '../common/notifications/notifications.module';
import { OrdersModule } from '../modules/orders/orders.module';
import { OtpQueue } from './queues/otp.queue';
import { OrdersQueue } from './queues/orders.queue';
import { OtpWorker } from './workers/otp.worker';
import { OrdersWorker } from './workers/orders.worker';

@Module({
  imports: [
    ConfigModule,
    NotificationsModule,
    forwardRef(() => OrdersModule),
    RabbitMQModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const rabbitUrl = configService.get<string>('RABBITMQ_URL');
        const exchangeName = configService.get<string>('RABBITMQ_EXCHANGE') || 'otp.exchange';
        const queueName = configService.get<string>('RABBITMQ_QUEUE') || 'otp.send';
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/34d99776-93ee-42b1-a9a1-026c72f6f285',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'jobs.module.ts:19',message:'RabbitMQ config resolved',data:{rabbitUrlPresent:!!rabbitUrl,exchangeName,queueName},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'H2'})}).catch(()=>{});
        // #endregion
        return {
          uri: rabbitUrl,
          exchanges: [
            {
              name: exchangeName,
              type: 'topic',
            },
          ],
          connectionInitOptions: { wait: true },
        };
      },
    }),
  ],
  providers: [OtpQueue, OrdersQueue, OtpWorker, OrdersWorker],
  exports: [OtpQueue, OrdersQueue],
})
export class JobsModule {}
