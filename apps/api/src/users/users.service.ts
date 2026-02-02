import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { NotFoundException } from '@nestjs/common';
import { UpdateUserDto } from './dto/updateuser.dto';
import { UserResponseDto } from './dto/userResponse.dto';

@Injectable()
export class UsersService {
    constructor(
        private prisma: PrismaService,
        private config: ConfigService,) { }

    async update(userId: number, dto: UpdateUserDto): Promise<UserResponseDto> {
        const data: { name?: string; age?: number } = {};
        if (dto.fullName !== undefined) data.name = dto.fullName;
        if (dto.age !== undefined) data.age = dto.age;
        const user = await this.prisma.user.update({
            where: { id: userId },
            data,
            select: {
                id: true,
                email: true,
                name: true,
                age: true,
            },
        })
        return {
            id: user.id,
            email: user.email,
            fullName: user.name ?? '',
            age: user.age ?? 0,
        };
    }

    async findOne(userId: number): Promise<UserResponseDto> {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                name: true,
                age: true,
            },
        })
        if (!user) throw new NotFoundException('User Not Found')

        return {
            id: user.id,
            email: user.email,
            fullName: user.name ?? '',
            age: user.age ?? 0,
        };
    }
    
    async findAll(): Promise<UserResponseDto[]> {
        const users = await this.prisma.user.findMany({
            select: {
                id: true,
                email: true,
                name: true,
                age: true
            }
        });
        return users.map(user => ({
            id: user.id,
            email: user.email,
            fullName: user.name ?? '',
            age: user.age ?? 0
        }));
    }

    async remove(userId: number):Promise<void> { 
         await this.prisma.user.delete({
      where: { id: userId },
    });
    }
}