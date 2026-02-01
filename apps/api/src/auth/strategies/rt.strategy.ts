import { PassportStrategy } from "@nestjs/passport"
import { ExtractJwt, StrategyOptionsWithRequest } from "passport-jwt"
import * as passportJwt from "passport-jwt"
import type { Request } from "express";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtPayloadWithRt } from "../types/jwt-payload.types";

const Strategy = passportJwt.Strategy;

// Custom extractor to get token from cookies or Authorization header
const cookieExtractor = (req: Request): string | null => {
    if (req && req.cookies) {
        return req.cookies['refresh_token'] || null;
    }
    return null;
};

@Injectable()
export class RtStrategy extends PassportStrategy(Strategy, 'jwt-refresh'){
    constructor(private config: ConfigService) {
        const options: StrategyOptionsWithRequest = {
          jwtFromRequest: ExtractJwt.fromExtractors([
              cookieExtractor,
              ExtractJwt.fromAuthHeaderAsBearerToken(), // Fallback to header
          ]),
          secretOrKey: config.get<string>('RT_SECRET') || '',
          passReqToCallback: true,
        };
        super(options);
    }

    async validate(req: Request, payload: { sub: number; email: string }): Promise<JwtPayloadWithRt> {
        // Try to get from cookie first, then header
        const refreshToken = req.cookies?.refresh_token || 
                           req.get('authorization')?.replace('Bearer', '').trim();
        
        if (!refreshToken) {
            throw new Error('Refresh token not found');
        }
        return {
            ...payload,
            refreshToken
        };
    }
}