import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';
import { UpdateWorkspaceDto } from './dto/update-workspace.dto';
import { AddMemberDto } from './dto/add-member.dto';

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
}
