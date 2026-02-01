import { IsEmail, IsNotEmpty, IsNumber, IsString } from "class-validator";
import { Type } from "class-transformer";

export class UsersDto{
@IsNotEmpty()
@IsEmail()
@IsString()
email:string;

@IsNotEmpty()
@IsString()
password:string;

@IsString()
fullName:string;

@IsNumber()
@Type(() => Number)
age: number;

}