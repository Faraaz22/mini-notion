import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';
import { UpdateWorkspaceDto } from './dto/update-workspace.dto';
import { AddMemberDto } from './dto/add-member.dto';
import { InviteByEmailDto } from './dto/invite-by-email.dto';

@Injectable()
export class WorkspaceService {
    constructor(private prisma: PrismaService) { }
    async create(userId: number, dto: CreateWorkspaceDto) {
        return this.prisma.$transaction(async (tx) => {
            const workspace = await tx.workspace.create({
                data: {
                    name: dto.name,
                    description: dto.description,
                    ownerId: userId,
                },
            });
            await tx.workspaceMember.create({
                data: {
                    workspaceId: workspace.id,
                    userId,
                    role: 'OWNER',
                },
            });
            return workspace;
        })
    }
    async findAllForUser(userId: number) {
        return await this.prisma.workspace.findMany({
            where: { members: { some: { userId } } },
            orderBy: { updatedAt: 'desc' }
        })
    }
    async findById(userId: number, workspaceId: string) {
        return await this.prisma.workspace.findUnique({
            where: { id: workspaceId }
        })
    }

   

    async update(userId: number, workspaceId: string, dto: UpdateWorkspaceDto) {
        // only owner or admin can update
        const membership = await this.prisma.workspaceMember.findUnique({
            where: { workspaceId_userId: { workspaceId, userId } },
        });
        if (!membership) throw new ForbiddenException('Access denied');
        if (['OWNER', 'ADMIN'].indexOf(membership.role) === -1) throw new ForbiddenException('Insufficient role');

        return this.prisma.workspace.update({ where: { id: workspaceId }, data: dto });
    }

    async addMember(userId: number, workspaceId: string, dto: AddMemberDto) {
        // only admin/owner can add members
        const membership = await this.prisma.workspaceMember.findUnique({
            where: { workspaceId_userId: { workspaceId, userId } },
        });
        if (!membership) throw new ForbiddenException('Access denied');
        if (['OWNER', 'ADMIN'].indexOf(membership.role) === -1) throw new ForbiddenException('Insufficient role');

        return this.prisma.workspaceMember.create({
            data: {
                workspaceId,
                userId: dto.userId,
                role: dto.role ?? 'MEMBER',
            },
        });
    }

    /** Invite a user to the workspace by email (OWNER / ADMIN). User must already have an account. */
    async addMemberByEmail(userId: number, workspaceId: string, dto: InviteByEmailDto) {
        const membership = await this.prisma.workspaceMember.findUnique({
            where: { workspaceId_userId: { workspaceId, userId } },
        });
        if (!membership) throw new ForbiddenException('Access denied');
        if (['OWNER', 'ADMIN'].indexOf(membership.role) === -1) throw new ForbiddenException('Insufficient role');

        const invitedUser = await this.prisma.user.findUnique({
            where: { email: dto.email.trim().toLowerCase() },
        });
        if (!invitedUser) throw new NotFoundException('No user found with this email');

        return this.prisma.workspaceMember.create({
            data: {
                workspaceId,
                userId: invitedUser.id,
                role: (dto.role ?? 'MEMBER') as 'ADMIN' | 'MEMBER',
            },
            include: { user: { select: { id: true, email: true, name: true } } },
        });
    }

   
    async getMembers(userId: number, workspaceId: string) {
        const membership = await this.prisma.workspaceMember.findUnique({
            where: { workspaceId_userId: { workspaceId, userId } },
        });
        if (!membership) throw new ForbiddenException('Access denied');

        return this.prisma.workspaceMember.findMany({
            where: { workspaceId },
            include: { user: { select: { id: true, email: true, name: true } } },
            orderBy: { joinedAt: 'asc' },
        });
    }
    async removeMember(userId: number, workspaceId: string, memberId: number) {
// owner cannot be removed via this endpoint (or define rules)
const membership = await this.prisma.workspaceMember.findUnique({
where: { workspaceId_userId: { workspaceId, userId } },
});
if (!membership) throw new ForbiddenException('Access denied');
if (['OWNER', 'ADMIN'].indexOf(membership.role) === -1) throw new ForbiddenException('Insufficient role');


// cannot remove the workspace owner
const toRemove = await this.prisma.workspaceMember.findUnique({ where: { workspaceId_userId: { workspaceId, userId: memberId } } });
if (!toRemove) throw new NotFoundException('Member not found');
if (toRemove.role === 'OWNER') throw new ForbiddenException('Cannot remove workspace owner');


return this.prisma.workspaceMember.delete({ where: { id: toRemove.id } });
}

    /** Delete workspace – only OWNER can delete. */
    async delete(userId: number, workspaceId: string) {
        const membership = await this.prisma.workspaceMember.findUnique({
            where: { workspaceId_userId: { workspaceId, userId } },
        });
        if (!membership) throw new ForbiddenException('Access denied');
        if (membership.role !== 'OWNER') throw new ForbiddenException('Only the workspace owner can delete it');

        await this.prisma.workspace.delete({ where: { id: workspaceId } });
    }
}
