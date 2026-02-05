import { Injectable, NestMiddleware, UnauthorizedException } from "@nestjs/common";
import { Request, Response, NextFunction } from "express";
import { ConfigService } from "@nestjs/config";
import * as jwt from 'jsonwebtoken';
@Injectable()
export class jwtMiddleware implements NestMiddleware {
    constructor(private readonly configService: ConfigService) {}
    use(req: Request, res: Response, next: NextFunction){
        const auth = req.headers.authorization;
        if(!auth || !auth.startsWith('Bearer ')) {
            throw new UnauthorizedException('Missing token');
        }
        const token = auth.split(' ')[1];
        try {
            const payload = jwt.verify(token, this.configService.get<string>('JWT_SECRET'));
            (req as any).user = payload;
            next()   
        } catch (error) {
            throw new UnauthorizedException('Invalid token');
        }
    }
}