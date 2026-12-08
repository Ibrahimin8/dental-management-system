import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

import { MedicalHistoryController } from './medical-history.controller';
import { MedicalHistoryService } from './medical-history.service';

@Module({
  imports: [
    PrismaModule,
    AuditLogsModule,
  ],

  controllers: [
    MedicalHistoryController,
  ],

  providers: [
    MedicalHistoryService,
  ],

  exports: [
    MedicalHistoryService,
  ],
})
export class MedicalHistoryModule {}

