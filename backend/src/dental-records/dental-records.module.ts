import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

import { DentalRecordsController } from './dental-records.controller';
import { DentalRecordsService } from './dental-records.service';

@Module({
  imports: [
    PrismaModule,
    AuditLogsModule,
  ],

  controllers: [
    DentalRecordsController,
  ],

  providers: [
    DentalRecordsService,
  ],

  exports: [
    DentalRecordsService,
  ],
})
export class DentalRecordsModule {}
