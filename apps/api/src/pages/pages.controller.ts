import {
  Controller,
  UseGuards,
  Post,
  Body,
  Get,
  Param,
  Patch,
  Delete,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
} from '@nestjs/swagger';

import { PagesService } from './pages.service';
import { CreatePageDto } from './dto/create-page.dto';
import { UpdatePageDto } from './dto/update-page.dto';
import { GetUser } from '../auth/decorators/get-user.decorator';

@ApiTags('Pages')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('workspaces/:workspaceId/pages')
export class PagesController {
  constructor(private readonly pagesService: PagesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all pages for a workspace' })
  @ApiParam({ name: 'workspaceId', type: String })
  @ApiResponse({ status: 200, description: 'List of pages' })
  findAll(
    @GetUser('sub') userId: number,
    @Param('workspaceId') workspaceId: string,
  ) {
    return this.pagesService.findAllByWorkspace(userId, workspaceId);
  }

  @Get(':pageId')
  @ApiOperation({ summary: 'Get a page by id' })
  @ApiParam({ name: 'workspaceId', type: String })
  @ApiParam({ name: 'pageId', type: String })
  @ApiResponse({ status: 200, description: 'Page' })
  findOne(
    @GetUser('sub') userId: number,
    @Param('workspaceId') workspaceId: string,
    @Param('pageId') pageId: string,
  ) {
    return this.pagesService.findOne(userId, workspaceId, pageId);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new page in the workspace' })
  @ApiParam({ name: 'workspaceId', type: String })
  @ApiResponse({ status: 201, description: 'Page created successfully' })
  create(
    @GetUser('sub') userId: number,
    @Param('workspaceId') workspaceId: string,
    @Body() dto: CreatePageDto,
  ) {
    return this.pagesService.create(userId, workspaceId, dto);
  }

  @Patch(':pageId')
  @ApiOperation({ summary: 'Update a page' })
  @ApiParam({ name: 'workspaceId', type: String })
  @ApiParam({ name: 'pageId', type: String })
  @ApiResponse({ status: 200, description: 'Page updated successfully' })
  update(
    @GetUser('sub') userId: number,
    @Param('workspaceId') workspaceId: string,
    @Param('pageId') pageId: string,
    @Body() dto: UpdatePageDto,
  ) {
    return this.pagesService.update(userId, pageId, dto);
  }

  @Delete(':pageId')
  @ApiOperation({ summary: 'Delete a page' })
  @ApiParam({ name: 'workspaceId', type: String })
  @ApiParam({ name: 'pageId', type: String })
  @ApiResponse({ status: 204, description: 'Page deleted successfully' })
  remove(
    @GetUser('sub') userId: number,
    @Param('workspaceId') workspaceId: string,
    @Param('pageId') pageId: string,
  ) {
    return this.pagesService.remove(userId, pageId);
  }
}
