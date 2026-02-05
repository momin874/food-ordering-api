import { MiddlewareConsumer,Module, NestModule, RequestMethod } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { typeOrmConfig } from './config/typeorm.config';
import { jwtMiddleware } from './common/middleware/jwt.middleware';
import { rateLimiter } from './common/middleware/rate-limit.middleware';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: typeOrmConfig,
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})

export class AppModule implements NestModule{
  configure(consumer: MiddlewareConsumer){
    consumer.apply(rateLimiter).forRoutes('*');
    consumer.apply(jwtMiddleware).exclude({path: 'auth/login', method: RequestMethod.POST}).forRoutes('*');
  }
}
