import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

import { TreatmentPlansController } from './treatment-plans.controller';
import { TreatmentPlansService } from './treatment-plans.service';

@Module({
  imports: [
    PrismaModule,
    AuditLogsModule,
  ],

  controllers: [
    TreatmentPlansController,
  ],

  providers: [
    TreatmentPlansService,
  ],

  exports: [
    TreatmentPlansService,
  ],
})
export class TreatmentPlansModule {}