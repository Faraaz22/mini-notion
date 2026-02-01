// permissions.module.ts
import { WorkspacePermissionService } from "./workspace-permissions.service";
import { Module, Logger } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [WorkspacePermissionService],
  exports: [WorkspacePermissionService],
})
export class PermissionsModule {
  private readonly logger = new Logger(PermissionsModule.name);
  constructor() {
    this.logger.log(`WorkspacePermissionService type: ${typeof WorkspacePermissionService}`);
    this.logger.log(`PrismaModule type: ${typeof PrismaModule}`);
  }
}