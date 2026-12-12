-- Preserve legacy rows while restoring schema objects missing from prior migrations.
-- Appointment links remain nullable until existing rows can be mapped from verified
-- source data. New records continue to require these links at the API layer.

ALTER TABLE "DentalRecord"
ADD COLUMN IF NOT EXISTS "appointmentId" INTEGER;

ALTER TABLE "TreatmentPlan"
ADD COLUMN IF NOT EXISTS "appointmentId" INTEGER;

ALTER TABLE "Diagnosis"
ADD COLUMN IF NOT EXISTS "appointmentId" INTEGER;

-- Rename the existing nullable Treatment link without changing its values.
DO $$
DECLARE
    has_old_column BOOLEAN;
    has_new_column BOOLEAN;
BEGIN
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'Treatment'
          AND column_name = 'patientRecordId'
    ) INTO has_old_column;

    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'Treatment'
          AND column_name = 'dentalRecordId'
    ) INTO has_new_column;

    IF has_old_column AND has_new_column THEN
        RAISE EXCEPTION
            'Both Treatment.patientRecordId and Treatment.dentalRecordId exist; reconcile values manually before migrating';
    ELSIF has_old_column THEN
        ALTER TABLE "Treatment" RENAME COLUMN "patientRecordId" TO "dentalRecordId";
    ELSIF NOT has_new_column THEN
        ALTER TABLE "Treatment" ADD COLUMN "dentalRecordId" INTEGER;
    END IF;
END
$$;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = '"Treatment"'::regclass
          AND conname = 'Treatment_patientRecordId_fkey'
    ) AND NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = '"Treatment"'::regclass
          AND conname = 'Treatment_dentalRecordId_fkey'
    ) THEN
        ALTER TABLE "Treatment"
        RENAME CONSTRAINT "Treatment_patientRecordId_fkey"
        TO "Treatment_dentalRecordId_fkey";
    END IF;

    IF EXISTS (
        SELECT 1 FROM pg_class i
        JOIN pg_namespace n ON n.oid = i.relnamespace
        WHERE n.nspname = current_schema()
          AND i.relname = 'Treatment_patientRecordId_idx'
    ) AND NOT EXISTS (
        SELECT 1 FROM pg_class i
        JOIN pg_namespace n ON n.oid = i.relnamespace
        WHERE n.nspname = current_schema()
          AND i.relname = 'Treatment_dentalRecordId_idx'
    ) THEN
        ALTER INDEX "Treatment_patientRecordId_idx"
        RENAME TO "Treatment_dentalRecordId_idx";
    END IF;
END
$$;

ALTER TABLE "Invoice"
ADD COLUMN IF NOT EXISTS "treatmentPlanId" INTEGER;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_type t
        JOIN pg_namespace n ON n.oid = t.typnamespace
        WHERE t.typname = 'NotificationType'
          AND n.nspname = current_schema()
    ) THEN
        CREATE TYPE "NotificationType" AS ENUM (
            'APPOINTMENT_CREATED',
            'APPOINTMENT_UPDATED',
            'APPOINTMENT_CANCELLED',
            'APPOINTMENT_CONFIRMED',
            'APPOINTMENT_CHECKED_IN',
            'APPOINTMENT_COMPLETED',
            'APPOINTMENT_NO_SHOW',
            'APPOINTMENT_REMINDER',
            'GENERAL'
        );
    END IF;
END
$$;

CREATE TABLE IF NOT EXISTS "Notification" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "type" "NotificationType" NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "entityId" INTEGER,
    "entityType" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "DentalRecord_appointmentId_idx"
ON "DentalRecord"("appointmentId");

CREATE INDEX IF NOT EXISTS "TreatmentPlan_appointmentId_idx"
ON "TreatmentPlan"("appointmentId");

CREATE INDEX IF NOT EXISTS "TreatmentPlan_patientId_status_idx"
ON "TreatmentPlan"("patientId", "status");

CREATE INDEX IF NOT EXISTS "Diagnosis_appointmentId_idx"
ON "Diagnosis"("appointmentId");

CREATE INDEX IF NOT EXISTS "Treatment_dentalRecordId_idx"
ON "Treatment"("dentalRecordId");

CREATE INDEX IF NOT EXISTS "Invoice_treatmentPlanId_idx"
ON "Invoice"("treatmentPlanId");

CREATE INDEX IF NOT EXISTS "Notification_userId_idx"
ON "Notification"("userId");

CREATE INDEX IF NOT EXISTS "Notification_userId_isRead_idx"
ON "Notification"("userId", "isRead");

CREATE INDEX IF NOT EXISTS "Notification_createdAt_idx"
ON "Notification"("createdAt");

CREATE INDEX IF NOT EXISTS "Notification_entityId_idx"
ON "Notification"("entityId");

CREATE INDEX IF NOT EXISTS "Notification_entityType_idx"
ON "Notification"("entityType");

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = '"DentalRecord"'::regclass
          AND conname = 'DentalRecord_appointmentId_fkey'
    ) THEN
        ALTER TABLE "DentalRecord"
        ADD CONSTRAINT "DentalRecord_appointmentId_fkey"
        FOREIGN KEY ("appointmentId") REFERENCES "Appointment"("id")
        ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = '"TreatmentPlan"'::regclass
          AND conname = 'TreatmentPlan_appointmentId_fkey'
    ) THEN
        ALTER TABLE "TreatmentPlan"
        ADD CONSTRAINT "TreatmentPlan_appointmentId_fkey"
        FOREIGN KEY ("appointmentId") REFERENCES "Appointment"("id")
        ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = '"Diagnosis"'::regclass
          AND conname = 'Diagnosis_appointmentId_fkey'
    ) THEN
        ALTER TABLE "Diagnosis"
        ADD CONSTRAINT "Diagnosis_appointmentId_fkey"
        FOREIGN KEY ("appointmentId") REFERENCES "Appointment"("id")
        ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = '"Treatment"'::regclass
          AND conname = 'Treatment_dentalRecordId_fkey'
    ) THEN
        ALTER TABLE "Treatment"
        ADD CONSTRAINT "Treatment_dentalRecordId_fkey"
        FOREIGN KEY ("dentalRecordId") REFERENCES "DentalRecord"("id")
        ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = '"Invoice"'::regclass
          AND conname = 'Invoice_treatmentPlanId_fkey'
    ) THEN
        ALTER TABLE "Invoice"
        ADD CONSTRAINT "Invoice_treatmentPlanId_fkey"
        FOREIGN KEY ("treatmentPlanId") REFERENCES "TreatmentPlan"("id")
        ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = '"Notification"'::regclass
          AND conname = 'Notification_userId_fkey'
    ) THEN
        ALTER TABLE "Notification"
        ADD CONSTRAINT "Notification_userId_fkey"
        FOREIGN KEY ("userId") REFERENCES "User"("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END
$$;
