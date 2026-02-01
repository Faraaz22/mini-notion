import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport"
import { ExtractJwt, StrategyOptionsWithoutRequest } from "passport-jwt"
import * as passportJwt from "passport-jwt"
import type { Request } from "express";
import { JwtPayload } from "../types/jwt-payload.types";

const Strategy = passportJwt.Strategy;

// Custom extractor for access token (from header or cookie)
const accessTokenExtractor = (req: Request): string | null => {
    // First try Authorization header
    const authHeader = req.get('authorization');
    if (authHeader) {
        return authHeader.replace('Bearer', '').trim();
    }
    // Fallback to cookie (optional, for convenience)
    if (req && req.cookies) {
        return req.cookies['access_token'] || null;
    }
    return null;
};

@Injectable()
export class AtStrategy extends PassportStrategy(Strategy, 'jwt'){
    constructor(private config: ConfigService) {
        const options: StrategyOptionsWithoutRequest = {
          jwtFromRequest: ExtractJwt.fromExtractors([accessTokenExtractor]),
          secretOrKey: config.get<string>('AT_SECRET') || '',
        };
        super(options);
    }

    async validate(payload: JwtPayload) {
        return payload;
    }
}