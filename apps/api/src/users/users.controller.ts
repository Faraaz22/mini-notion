import { Controller, HttpCode, HttpStatus, Body, Delete, Param, Patch, Get, Req } from '@nestjs/common';
import type { Request } from 'express';
import { UsersService } from './users.service';
import { UserResponseDto } from './dto/userResponse.dto';
import { UpdateUserDto } from './dto/updateuser.dto';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { JwtPayload } from '../auth/types';
import { ApiOkResponse, ApiNoContentResponse, ApiParam, ApiTags, ApiBody } from '@nestjs/swagger';

@ApiTags('users')
@UseGuards(AuthGuard('jwt'))
@Controller('users')
export class UsersController {
  constructor(private readonly userService: UsersService) {}


  @Patch('/me')
  @ApiOkResponse({ type: UserResponseDto, description: 'Updated user info' })
  @ApiBody({ type: UpdateUserDto })
  update(
    @Req() req: Request,
    @Body() dto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    const user = req.user as JwtPayload;
    return this.userService.update(user.sub , dto);
  }


  @Get('/list')
  @ApiOkResponse({ type: UserResponseDto, isArray: true, description: 'List all users' })
  findAll(): Promise<UserResponseDto[]> {
    return this.userService.findAll();
  }


  @Get('/list/:id')
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({ type: UserResponseDto, description: 'Get user by id' })
  findOne(@Param('id') id: number): Promise<UserResponseDto> {
    return this.userService.findOne(id);
  }


  @Delete(':id')
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiNoContentResponse({ description: 'User deleted' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: number): Promise<void> {
    await this.userService.remove(id);
  }
}
