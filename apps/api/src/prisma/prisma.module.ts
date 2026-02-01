import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
// so we do not have to import it in other modules it comes from nest common 
@Global()
@Module({
  providers: [PrismaService],
  exports:[PrismaService]
})
export class PrismaModule {}
