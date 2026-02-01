import { Module } from '@nestjs/common';
import { BlocksController } from './blocks.controller';
import { BlocksService } from './blocks.service';
import { PermissionsModule } from '../common/permissions/permissions.module';
import { PrismaModule } from '../prisma/prisma.module';
@Module({
  controllers: [BlocksController],
  providers: [BlocksService],
    imports: [PrismaModule, PermissionsModule],
})
export class BlocksModule {}
