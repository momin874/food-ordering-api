import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { User } from '../modules/users/entities/user.entity';

export const typeOrmConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => {
  const isProd = configService.get<string>('NODE_ENV') === 'production';
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/34d99776-93ee-42b1-a9a1-026c72f6f285',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'typeorm.config.ts:8',message:'TypeORM config factory called',data:{isProd},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'H8'})}).catch(()=>{});
  // #endregion
  const emailDesignType = (Reflect as any)?.getMetadata?.('design:type', User.prototype, 'email')?.name;
  const phoneDesignType = (Reflect as any)?.getMetadata?.('design:type', User.prototype, 'phone')?.name;
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/34d99776-93ee-42b1-a9a1-026c72f6f285',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'typeorm.config.ts:12',message:'User design types',data:{emailDesignType,phoneDesignType},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'H8'})}).catch(()=>{});
  // #endregion

  return {
    type: 'postgres',
    host: configService.get<string>('DB_HOST'),
    port: configService.get<number>('DB_PORT') ?? 5432,
    username: configService.get<string>('DB_USER'),
    password: configService.get<string>('DB_PASS'),
    database: configService.get<string>('DB_NAME'),
    migrations: [__dirname + '/../migrations/*.{ts,js}'],
    autoLoadEntities: true,
    synchronize: !isProd,
  };
};