import { Injectable, NestMiddleware, UnauthorizedException } from "@nestjs/common";
import { Request, Response, NextFunction } from "express";
import { ConfigService } from "@nestjs/config";
import * as jwt from 'jsonwebtoken';
@Injectable()
export class jwtMiddleware implements NestMiddleware {
    constructor(private readonly configService: ConfigService) {}
    use(req: Request, res: Response, next: NextFunction){
        const auth = req.headers.authorization;
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/34d99776-93ee-42b1-a9a1-026c72f6f285',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'jwt.middleware.ts:10',message:'JWT middleware entry',data:{hasAuthHeader:!!auth,hasBearerPrefix:!!auth?.startsWith('Bearer ')},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'H1'})}).catch(()=>{});
        // #endregion
        if(!auth || !auth.startsWith('Bearer ')) {
            throw new UnauthorizedException('Missing token');
        }
        const token = auth.split(' ')[1];
        try {
            const secret = this.configService.get<string>('JWT_SECRET');
            // #region agent log
            fetch('http://127.0.0.1:7242/ingest/34d99776-93ee-42b1-a9a1-026c72f6f285',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'jwt.middleware.ts:18',message:'JWT secret resolved',data:{secretPresent:!!secret},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'H1'})}).catch(()=>{});
            // #endregion
            if (!secret) {
                throw new UnauthorizedException('JWT secret not configured');
            }
            const payload = jwt.verify(token, secret);
            (req as any).user = payload;
            // #region agent log
            fetch('http://127.0.0.1:7242/ingest/34d99776-93ee-42b1-a9a1-026c72f6f285',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'jwt.middleware.ts:23',message:'JWT verified',data:{verified:true},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'H1'})}).catch(()=>{});
            // #endregion
            next()   
        } catch (error) {
            // #region agent log
            fetch('http://127.0.0.1:7242/ingest/34d99776-93ee-42b1-a9a1-026c72f6f285',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'jwt.middleware.ts:26',message:'JWT verification failed',data:{errorName:(error as Error)?.name || 'UnknownError'},timestamp:Date.now(),sessionId:'debug-session',runId:'pre-fix',hypothesisId:'H1'})}).catch(()=>{});
            // #endregion
            throw new UnauthorizedException('Invalid token');
        }
    }
}