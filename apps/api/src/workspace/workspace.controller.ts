import { Controller, Post, Body, UseGuards, Request, Get, Param, Patch, Delete } from '@nestjs/common';
import { WorkspaceService } from './workspace.service';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';
import { UpdateWorkspaceDto } from './dto/update-workspace.dto';
import { AddMemberDto } from './dto/add-member.dto';
import { InviteByEmailDto } from './dto/invite-by-email.dto';
import { AuthGuard } from '@nestjs/passport';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';

@ApiTags('Workspaces')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('workspaces')
export class WorkspaceController {
    constructor(private readonly workspaceService: WorkspaceService) {}
  @Post()
  @ApiOperation({ summary: 'Create a new workspace' })
  @ApiResponse({ status: 201, description: 'Workspace created' })
  create(
    @GetUser('sub') userId: number,
    @Body() dto: CreateWorkspaceDto,
  ) {
    return this.workspaceService.create(userId, dto);
  }

  // Get all workspaces for logged-in user
  @Get()
  findAll(@GetUser('sub') userId: number) {
    return this.workspaceService.findAllForUser(userId);
  }

  // Get a single workspace
  @Get(':id')
  @ApiOperation({ summary: 'Get a workspace by id' })
  @ApiParam({ name: 'id', type: String })
  findOne(
    @GetUser('sub') userId: number,
    @Param('id') workspaceId: string,
  ) {
    return this.workspaceService.findById(userId, workspaceId);
  }



  // Update workspace (OWNER / ADMIN)
  @Patch(':id')
  @ApiOperation({ summary: 'Update a workspace' })
  update(
    @GetUser('sub') userId: number,
    @Param('id') workspaceId: string,
    @Body() dto: UpdateWorkspaceDto,
  ) {
    return this.workspaceService.update(userId, workspaceId, dto);
  }

  // Invite member by email (OWNER / ADMIN) 
  @Post(':id/members/invite')
  @ApiOperation({ summary: 'Invite a user to the workspace by email' })
  @ApiBody({ type: InviteByEmailDto })
  inviteByEmail(
    @GetUser('sub') userId: number,
    @Param('id') workspaceId: string,
    @Body() dto: InviteByEmailDto,
  ) {
    return this.workspaceService.addMemberByEmail(userId, workspaceId, dto);
  }

  
  @Get(':id/members')
  @ApiOperation({ summary: 'List workspace members' })
  getMembers(
    @GetUser('sub') userId: number,
    @Param('id') workspaceId: string,
  ) {
    return this.workspaceService.getMembers(userId, workspaceId);
  }

  // Add member by userId (OWNER / ADMIN)
  @Post(':id/members')
  @ApiOperation({ summary: 'Add a member to a workspace' })
  @ApiBody({ type: AddMemberDto })
  addMember(
    @GetUser('sub') userId: number,
    @Param('id') workspaceId: string,
    @Body() dto: AddMemberDto,
  ) {
    return this.workspaceService.addMember(userId, workspaceId, dto);
  }

  // Remove member from workspace (OWNER / ADMIN) – must be before Delete(':id')
  @Delete(':id/members/:memberId')
  removeMember(
    @GetUser('sub') userId: number,
    @Param('id') workspaceId: string,
    @Param('memberId') memberId: string,
  ) {
    return this.workspaceService.removeMember(
      userId,
      workspaceId,
      Number(memberId),
    );
  }

  // Delete workspace (OWNER only)
  @Delete(':id')
  @ApiOperation({ summary: 'Delete a workspace' })
  delete(
    @GetUser('sub') userId: number,
    @Param('id') workspaceId: string,
  ) {
    return this.workspaceService.delete(userId, workspaceId);
  }
}