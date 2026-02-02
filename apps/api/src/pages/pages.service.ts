import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePageDto } from './dto/create-page.dto';
import { UpdatePageDto } from './dto/update-page.dto';
import { WorkspacePermissionService } from '../common/permissions/workspace-permissions.service';
@Injectable()
export class PagesService {
constructor(private prisma: PrismaService, private perms: WorkspacePermissionService) {}


async create(userId: number, workspaceId: string, dto: CreatePageDto) {
    await this.perms.ensureUserHasRole(userId, workspaceId, 'MEMBER');
    return this.prisma.page.create({
        data: {
            title: dto.title ?? 'New Page',
            content: dto.content ?? {
                type: 'doc',
                content: [],
              },
            ownerId: userId,
            workspaceId,
        },
    });
}


async findAll(userId: number) {
// personal pages + pages in user's workspaces
const personal = this.prisma.page.findMany({ where: { ownerId: userId } });
const workspacePages = this.prisma.page.findMany({ where: { workspace: { members: { some: { userId } } } } });
return Promise.all([personal, workspacePages]).then(([p, w]) => ({ personal: p, workspace: w }));
}
async findAllByWorkspace(userId: number, workspaceId: string) {
    await this.perms.ensureUserHasRole(userId, workspaceId, 'MEMBER');
    return this.prisma.page.findMany({
        where: { workspaceId },
        orderBy: { updatedAt: 'desc' },
    });
}

async findOne(userId: number, workspaceId: string, pageId: string) {
    await this.perms.ensureUserHasRole(userId, workspaceId, 'MEMBER');
    const page = await this.prisma.page.findFirst({
        where: { id: pageId, workspaceId },
    });
    if (!page) throw new NotFoundException('Page not found');
    return page;
}

async update(userId: number, pageId: string, dto: UpdatePageDto & { version?: number }) {
// permission check + optimistic lock
// Use transaction to fetch + update
return this.prisma.$transaction(async (tx) => {
const page = await tx.page.findUnique({ where: { id: pageId } });
if (!page) throw new NotFoundException('Page Not Found');


if (page.workspaceId) {
await this.perms.ensureUserHasRole(userId, page.workspaceId, 'MEMBER');
} else {
if (page.ownerId !== userId) throw new ForbiddenException('Access Denied');
}


if (dto.version != null && page.version !== dto.version) {
throw new ForbiddenException('Page modified by another user');
}


return tx.page.update({ where: { id: pageId }, data: { ...dto, version: { increment: 1 } } });
});
}


async remove(userId: number, pageId: string) {
return this.prisma.$transaction(async (tx) => {
const page = await tx.page.findUnique({ where: { id: pageId } });
if (!page) throw new NotFoundException('Page Not Found');


if (page.workspaceId) {
await this.perms.ensureUserHasRole(userId, page.workspaceId, 'ADMIN');
} else {
if (page.ownerId !== userId) throw new ForbiddenException('Access Denied');
}


return tx.page.delete({ where: { id: pageId } });
});
}

}
