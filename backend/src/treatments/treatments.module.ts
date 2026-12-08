import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

import { TreatmentsController } from './treatments.controller';
import { TreatmentsService } from './treatments.service';

@Module({
  imports: [
    PrismaModule,
    AuditLogsModule,
  ],

  controllers: [
    TreatmentsController,
  ],

  providers: [
    TreatmentsService,
  ],

  exports: [
    TreatmentsService,
  ],
})
export class TreatmentsModule {}