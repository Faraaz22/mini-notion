import { ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { AuthDto } from './dto';
import * as bcrypt from 'bcrypt'
import { Tokens } from './types';
import { JwtService } from '@nestjs/jwt';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';

@Injectable()
export class AuthService {
    // inject prisma
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
        private config: ConfigService,
    ) { }

    hashData(data: string) {
        return bcrypt.hash(data, 10);
    }

    async signup(dto: AuthDto): Promise<Tokens> {
        const hash = await this.hashData(dto.password);
        try {
            const newUser = await this.prisma.user.create({
                data: {
                    name: dto.name,
                    email: dto.email,
                    hashedPassword: hash,
                },
            })
            const tokens = await this.getTokens(newUser.id, newUser.email);
            await this.updatedRtHash(newUser.id, tokens.refresh_token);
            return tokens;
        } catch (error) {
            if (
                error instanceof PrismaClientKnownRequestError &&
                error.code == 'P2002'
            ) {
                throw new ForbiddenException("Email already exists")
            }
            throw error;
        }
    }


    async signin(dto: AuthDto): Promise<Tokens> {
        const user = await this.prisma.user.findUnique({
            where: {
                email: dto.email
            }
        });
        
        // Use generic error message to prevent email enumeration
        if (!user) {
            throw new ForbiddenException('Invalid credentials');
        }
    
        const passwordMatches = await bcrypt.compare(dto.password, user.hashedPassword);
        if (!passwordMatches) {
            throw new ForbiddenException('Invalid credentials');
        }
    
        const tokens = await this.getTokens(user.id, user.email);
        await this.updatedRtHash(user.id, tokens.refresh_token);
        return tokens;
    }
  
    async logout(userId: number): Promise<void> {
        // Clear refresh token from database
        await this.prisma.user.updateMany({
            where: {
                id: userId,
                hashedRefreshToken: {
                    not: null,
                },
            },
            data: {
                hashedRefreshToken: null,
                refreshTokenExpires: null,
            },
        });
    }
    async refresh(userId: number, refreshToken: string): Promise<Tokens> {
        // Find user and verify refresh token
        const user = await this.prisma.user.findUnique({
            where: {
                id: userId,
            },
        });

        if (!user || !user.hashedRefreshToken) {
            throw new ForbiddenException('Access Denied');
        }

        // Verify the refresh token matches the stored hash
        const rtMatches = await bcrypt.compare(refreshToken, user.hashedRefreshToken);
        if (!rtMatches) {
            throw new ForbiddenException('Access Denied');
        }

        // Check if refresh token has expired (if expiration is stored)
        if (user.refreshTokenExpires && user.refreshTokenExpires < new Date()) {
            throw new ForbiddenException('Refresh token expired');
        }

        // Generate new tokens
        const tokens = await this.getTokens(user.id, user.email);
        await this.updatedRtHash(user.id, tokens.refresh_token);
        return tokens;
    }





    // utility 
    async updatedRtHash(userId: number, rt: string) {
        const hashedRt = await this.hashData(rt);
        // Set expiration to 7 days from now
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);
        
        await this.prisma.user.update({
            where: {
                id: userId,
            },
            data: {
                hashedRefreshToken: hashedRt,
                refreshTokenExpires: expiresAt,
            }
        });
    }


    async getTokens(userId: number, email: string) {
        // Execute everything at once using Promise.all
        const [at, rt] = await Promise.all([
            this.jwtService.signAsync(
                {
                    sub: userId,
                    email
                },
                {
                    secret: this.config.get<string>('AT_SECRET'),
                    expiresIn: 60 * 15, // 15 minutes
                },
            ),
            this.jwtService.signAsync(
                {
                    sub: userId,
                    email
                },
                {
                    secret: this.config.get<string>('RT_SECRET'),
                    expiresIn: 60 * 60 * 24 * 7, // 7 days
                },
            )
        ]);

        return { access_token: at, refresh_token: rt };
    }
}
