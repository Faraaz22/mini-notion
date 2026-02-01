import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';


@Injectable()
export class WorkspacePermissionService {
    constructor(private prisma: PrismaService) { }

    // 1/ check if a user can perform a workspace level operation
    async ensureUserIsWorkspaceMember(userId: number, workspaceId: string) {
        const membership = await this.prisma.workspaceMember.findUnique({
            where: { workspaceId_userId: { workspaceId, userId } }
        });
        if (!membership) throw new ForbiddenException('Access denied: not a workspace member');
        return membership;
    }

    //Ensure user has a minimum role 
    async ensureUserHasRole(userId: number, workspaceId: string, minRole: 'ADMIN' | 'OWNER' | 'MEMBER') {
        const membership = await this.ensureUserIsWorkspaceMember(userId, workspaceId);
        const rank = { MEMBER: 1, ADMIN: 2, OWNER: 3 } as Record<string, number>;
        if (rank[membership.role] < rank[minRole]) throw new ForbiddenException(`Not allowed to perform with  ${membership.role}`)
        return membership;
    }

    // If a page belongs to a workspace, ensure the user is authorized (member with appropriate role) otherwise if personal page ensure owner matches
    async ensureUserCanAccessPage(userId: number, pageId: string, minRole: 'ADMIN' | 'OWNER' | 'MEMBER') {
        const page = await this.prisma.page.findUnique({ where: { id: pageId }, include: { workspace: true } });
        if (!page) throw new NotFoundException('Page not found');
        if (page.workspaceId) {
            return this.ensureUserHasRole(userId, page.workspaceId, minRole);
        }
        if (page.ownerId !== userId) throw new ForbiddenException('Access denied');
        return { role: 'OWNER' };

    }
}