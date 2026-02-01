import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PagesModule } from './pages/pages.module';
import { BlocksModule } from './blocks/blocks.module';
import { GoogleModule } from './google/google.module';
import { WorkspaceModule } from './workspace/workspace.module';
import { PermissionsModule } from './common/permissions/permissions.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    PermissionsModule,
    WorkspaceModule,
    PagesModule,
    BlocksModule,
    // // GoogleModule,
    
  ],
  controllers: [AppController],
})
export class AppModule {}
