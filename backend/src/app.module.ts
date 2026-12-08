import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { PatientsModule } from './patients/patients.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { DentistsModule } from './dentists/dentists.module';
import { DentalRecordsModule } from './dental-records/dental-records.module';
import { MedicalHistoryModule } from './medical-history/medical-history.module';
import { TreatmentPlansModule } from './treatment-plans/treatment-plans.module';
import { TreatmentsModule } from './treatments/treatments.module';
import { PrescriptionsModule } from './prescriptions/prescriptions.module';
import { InvoicesModule } from './invoices/invoices.module';
import { PaymentsModule } from './payments/payments.module';
import { UsersModule } from './users/users.module';
import { AuditLogsModule } from './audit-logs/audit-logs.module';
import { DiagnosesModule } from './diagnoses/diagnoses.module';
import { MedicinesModule } from './medicines/medicines.module';
import { ReportsModule } from './reports/reports.module';
import { MediaModule } from './media/media.module';
import { NotificationsModule } from './notifications/notifications.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule, 
    PatientsModule,
    AppointmentsModule,
    DentistsModule,
    DentalRecordsModule,
    DiagnosesModule,
    MedicalHistoryModule,
    MedicinesModule,
    TreatmentPlansModule,
    TreatmentsModule,
    PrescriptionsModule,
    InvoicesModule,
    PaymentsModule,
    UsersModule,
    AuditLogsModule,
    ReportsModule,
    MediaModule,
    NotificationsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}