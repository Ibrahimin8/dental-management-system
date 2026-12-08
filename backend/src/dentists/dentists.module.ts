import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module';

import { DentistsController } from './dentists.controller';
import { DentistsService } from './dentists.service';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
  imports: [PrismaModule, AuditLogsModule],
  controllers: [DentistsController],
  providers: [DentistsService],
  exports: [DentistsService],
})
export class DentistsModule {}