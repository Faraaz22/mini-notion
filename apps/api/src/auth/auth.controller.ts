import { Controller, Req, Post, Body, HttpCode, HttpStatus, UseGuards, Get, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { AuthDto } from './dto';
import { Tokens } from './types';
import { AuthGuard } from '@nestjs/passport';
import { JwtPayload, JwtPayloadWithRt } from './types/jwt-payload.types';
import { ApiTags, ApiBody, ApiOkResponse, ApiCreatedResponse, ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { UsersService } from '../users/users.service';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
    constructor(
        private authService: AuthService,
        private usersService: UsersService
    ) {}

    @Post('/signup')
    @ApiCreatedResponse({ description: 'User signed up' })
    @ApiBody({ type: AuthDto })
    @HttpCode(HttpStatus.CREATED)
    async signup(
        @Body() dto: AuthDto,  // ← INPUT: { email: string, password: string }
        @Res({ passthrough: true }) res: Response
    ): Promise<{ access_token: string }> {
        // Step 1: Service receives email/password, validates, creates user, generates tokens
        // Returns: { access_token: "jwt...", refresh_token: "jwt..." }
        const tokens: Tokens = await this.authService.signup(dto);
        
        // Step 2: Set refresh_token as httpOnly cookie (secure, not accessible via JavaScript)
        res.cookie('refresh_token', tokens.refresh_token, {
            httpOnly: true,  // Prevents XSS attacks
            secure: process.env.NODE_ENV === 'production',  // HTTPS only in production
            sameSite: 'lax',  // CSRF protection
            maxAge: 60 * 60 * 24 * 7 * 1000,  // 7 days
            path: '/',
        });
        
        // Step 3: Return ONLY access_token in response body
        // Frontend stores this in memory (not localStorage)
        return { access_token: tokens.access_token };
    }

    @Post('/signin')
    @ApiOkResponse({ description: 'User signed in' })
    @ApiBody({ type: AuthDto })
    @HttpCode(HttpStatus.OK)
    async signin(
        @Body() dto: AuthDto,  // ← INPUT: { email: string, password: string }
        @Res({ passthrough: true }) res: Response
    ): Promise<{ access_token: string }> {
        // Step 1: Service validates email/password, generates tokens
        const tokens: Tokens = await this.authService.signin(dto);
        
        // Step 2: Set refresh_token as cookie
        res.cookie('refresh_token', tokens.refresh_token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7 * 1000,
            path: '/',
        });
        
        // Step 3: Return only access_token
        return { access_token: tokens.access_token };
    }

    

    @ApiBearerAuth()
    @UseGuards(AuthGuard('jwt'))
    @Get('/me')
    @ApiOkResponse({ description: 'Get current user' })
    @ApiUnauthorizedResponse({ description: 'Unauthorized' })
    async getMe(@Req() req: Request) {
        const user = req.user as JwtPayload;
        if (!user || !user.sub) {
            throw new Error('User not found in request');
        }
        return this.usersService.findOne(user.sub);
    }

    @ApiBearerAuth()
    @UseGuards(AuthGuard('jwt'))
    @Post('/logout')
    @ApiOkResponse({ description: 'User logged out' })
    @ApiUnauthorizedResponse({ description: 'Unauthorized' })
    @HttpCode(HttpStatus.OK)
    async logout(
        @Req() req: Request,
        @Res({ passthrough: true }) res: Response
    ): Promise<void> {
        const user = req.user as JwtPayload;
        if (!user || !user.sub) {
            throw new Error('User not found in request');
        }
        
        // Clear refresh token from database
        await this.authService.logout(user.sub);
        
        // Clear refresh token cookie
        res.clearCookie('refresh_token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
        });
    }
    @UseGuards(AuthGuard('jwt-refresh'))
    @Post('/refresh')
    @ApiOkResponse({ description: 'Tokens refreshed' })
    @ApiUnauthorizedResponse({ description: 'Invalid refresh token' })
    @HttpCode(HttpStatus.OK)
    async refresh(
        @Req() req: Request,
        @Res({ passthrough: true }) res: Response
    ): Promise<{ access_token: string }> {
        // The refresh token comes from the httpOnly cookie (extracted by RtStrategy)
        const user = req.user as JwtPayloadWithRt;
        if (!user || !user.sub || !user.refreshToken) {
            throw new Error('Invalid refresh token');
        }
        
        // Service validates refresh token and generates new tokens
        const tokens: Tokens = await this.authService.refresh(user.sub, user.refreshToken);
        
        // Set new refresh_token cookie
        res.cookie('refresh_token', tokens.refresh_token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7 * 1000,
            path: '/',
        });
        
        // Return new access_token
        return { access_token: tokens.access_token };
    }
}