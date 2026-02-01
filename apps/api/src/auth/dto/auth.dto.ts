import { IsEmail, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { ApiProperty } from '@nestjs/swagger';


export class AuthDto{
    @IsNotEmpty()
    @IsEmail()
    @IsString()
    @ApiProperty({ example: 'user@example.com' })
    email: string;


    @IsOptional()
    @IsString()
    @ApiProperty({ example: 'test user', required: false })
    name?: string;

    @IsNotEmpty()
    @IsString()
    @ApiProperty({ example: 'strongPassword123' })
    password: string;
}