import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBlockDto } from './dto/create-block.dto';
import { UpdateBlockDto } from './dto/update-block.dto';
import { WorkspacePermissionService } from '../common/permissions/workspace-permissions.service';


@Injectable()
export class BlocksService {
constructor(private prisma: PrismaService, private perms: WorkspacePermissionService) {}


async create(userId: number, pageId: string, dto: CreateBlockDto) {
return this.prisma.$transaction(async (tx) => {
// verify access (will throw if not allowed)
await this.perms.ensureUserCanAccessPage(userId, pageId, 'MEMBER');


// compute safe fractional position. We'll compute last position inside tx to avoid races.
const last = await tx.block.findFirst({ where: { pageId }, orderBy: { position: 'desc' } });
const position = last ? last.position + 1 : 1;


return tx.block.create({ data: { ...dto, pageId, position } });
});
}


async findAll(userId: number, pageId: string) {
await this.perms.ensureUserCanAccessPage(userId, pageId, 'MEMBER');
return this.prisma.block.findMany({ where: { pageId }, orderBy: { position: 'asc' } });
}


async update(userId: number, blockId: string, dto: UpdateBlockDto & { version?: number }) {
return this.prisma.$transaction(async (tx) => {
const block = await tx.block.findUnique({ where: { id: blockId }, include: { page: true } });
if (!block) throw new NotFoundException('Block not found');


// permission
if (block.page.workspaceId) {
await this.perms.ensureUserHasRole(userId, block.page.workspaceId, 'MEMBER');
} else {
if (block.page.ownerId !== userId) throw new ForbiddenException('Access denied');
}


// optimistic lock
if (dto.version != null && block.version !== dto.version) {
throw new ForbiddenException('Block was modified by another user');
}


return tx.block.update({ where: { id: blockId }, data: { ...dto, version: { increment: 1 } } });
});
}


async remove(userId: number, blockId: string) {
return this.prisma.$transaction(async (tx) => {
const block = await tx.block.findUnique({ where: { id: blockId }, include: { page: true } });
if (!block) throw new NotFoundException('Block not found');


if (block.page.workspaceId) {
await this.perms.ensureUserHasRole(userId, block.page.workspaceId, 'ADMIN');
} else {
if (block.page.ownerId !== userId) throw new ForbiddenException('Access denied');
}


return tx.block.delete({ where: { id: blockId } });
});
}
}