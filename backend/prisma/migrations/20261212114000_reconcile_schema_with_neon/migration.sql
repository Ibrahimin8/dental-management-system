-- 1. Add missing columns safely (nullable first so existing rows are preserved)
ALTER TABLE "public"."DentalRecord"
  ADD COLUMN IF NOT EXISTS "appointmentId" INTEGER;

ALTER TABLE "public"."TreatmentPlan"
  ADD COLUMN IF NOT EXISTS "appointmentId" INTEGER;

ALTER TABLE "public"."Diagnosis"
  ADD COLUMN IF NOT EXISTS "appointmentId" INTEGER,
  ADD COLUMN IF NOT EXISTS "dentalRecordId" INTEGER;

ALTER TABLE "public"."Treatment"
  ADD COLUMN IF NOT EXISTS "dentalRecordId" INTEGER;

ALTER TABLE "public"."Invoice"
  ADD COLUMN IF NOT EXISTS "treatmentPlanId" INTEGER;

ALTER TABLE "public"."User"
  ADD COLUMN IF NOT EXISTS "mustChangePassword" BOOLEAN NOT NULL DEFAULT false;

-- 2. NotificationType enum & Notification table (idempotent)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'NotificationType') THEN
    CREATE TYPE "public"."NotificationType" AS ENUM (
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

CREATE TABLE IF NOT EXISTS "public"."Notification" (
  "id" SERIAL NOT NULL,
  "userId" INTEGER NOT NULL,
  "type" "public"."NotificationType" NOT NULL,
  "title" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "isRead" BOOLEAN NOT NULL DEFAULT false,
  "entityId" INTEGER,
  "entityType" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- 3. Backfill unambiguous DentalRecord.appointmentId (same patient, dentist, and UTC day, single match)
WITH matched_dr AS (
  SELECT
    dr.id AS dental_record_id,
    a.id AS appointment_id,
    COUNT(*) OVER (PARTITION BY dr.id) AS cnt
  FROM "public"."DentalRecord" dr
  JOIN "public"."Appointment" a
    ON a."patientId" = dr."patientId"
   AND a."dentistId" = dr."dentistId"
   AND DATE(a."date" AT TIME ZONE 'UTC') = DATE(dr."createdAt" AT TIME ZONE 'UTC')
  WHERE dr."appointmentId" IS NULL
)
UPDATE "public"."DentalRecord" dr
SET "appointmentId" = m.appointment_id
FROM matched_dr m
WHERE dr.id = m.dental_record_id
  AND m.cnt = 1;

-- 4. Backfill unambiguous TreatmentPlan.appointmentId (same patient and UTC day, single match)
WITH matched_tp AS (
  SELECT
    tp.id AS treatment_plan_id,
    a.id AS appointment_id,
    COUNT(*) OVER (PARTITION BY tp.id) AS cnt
  FROM "public"."TreatmentPlan" tp
  JOIN "public"."Appointment" a
    ON a."patientId" = tp."patientId"
   AND DATE(a."date" AT TIME ZONE 'UTC') = DATE(tp."createdAt" AT TIME ZONE 'UTC')
  WHERE tp."appointmentId" IS NULL
)
UPDATE "public"."TreatmentPlan" tp
SET "appointmentId" = m.appointment_id
FROM matched_tp m
WHERE tp.id = m.treatment_plan_id
  AND m.cnt = 1;

-- 5. Backfill unambiguous Diagnosis.appointmentId (same patient, dentist, and UTC day, single match)
WITH matched_diag AS (
  SELECT
    d.id AS diagnosis_id,
    a.id AS appointment_id,
    COUNT(*) OVER (PARTITION BY d.id) AS cnt
  FROM "public"."Diagnosis" d
  JOIN "public"."Appointment" a
    ON a."patientId" = d."patientId"
   AND a."dentistId" = d."dentistId"
   AND DATE(a."date" AT TIME ZONE 'UTC') = DATE(d."createdAt" AT TIME ZONE 'UTC')
  WHERE d."appointmentId" IS NULL
)
UPDATE "public"."Diagnosis" d
SET "appointmentId" = m.appointment_id
FROM matched_diag m
WHERE d.id = m.diagnosis_id
  AND m.cnt = 1;

-- 6. Indexes
CREATE INDEX IF NOT EXISTS "DentalRecord_appointmentId_idx" ON "public"."DentalRecord" ("appointmentId");
CREATE INDEX IF NOT EXISTS "TreatmentPlan_appointmentId_idx" ON "public"."TreatmentPlan" ("appointmentId");
CREATE INDEX IF NOT EXISTS "Diagnosis_appointmentId_idx" ON "public"."Diagnosis" ("appointmentId");
CREATE INDEX IF NOT EXISTS "Treatment_dentalRecordId_idx" ON "public"."Treatment" ("dentalRecordId");
CREATE INDEX IF NOT EXISTS "Invoice_treatmentPlanId_idx" ON "public"."Invoice" ("treatmentPlanId");
CREATE INDEX IF NOT EXISTS "Notification_userId_idx" ON "public"."Notification" ("userId");
CREATE INDEX IF NOT EXISTS "Notification_userId_isRead_idx" ON "public"."Notification" ("userId", "isRead");
CREATE INDEX IF NOT EXISTS "Notification_createdAt_idx" ON "public"."Notification" ("createdAt");
CREATE INDEX IF NOT EXISTS "Notification_entityId_idx" ON "public"."Notification" ("entityId");
CREATE INDEX IF NOT EXISTS "Notification_entityType_idx" ON "public"."Notification" ("entityType");

-- 7. Foreign keys (added idempotently)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'DentalRecord_appointmentId_fkey') THEN
    ALTER TABLE "public"."DentalRecord"
      ADD CONSTRAINT "DentalRecord_appointmentId_fkey"
      FOREIGN KEY ("appointmentId") REFERENCES "public"."Appointment"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'TreatmentPlan_appointmentId_fkey') THEN
    ALTER TABLE "public"."TreatmentPlan"
      ADD CONSTRAINT "TreatmentPlan_appointmentId_fkey"
      FOREIGN KEY ("appointmentId") REFERENCES "public"."Appointment"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Diagnosis_appointmentId_fkey') THEN
    ALTER TABLE "public"."Diagnosis"
      ADD CONSTRAINT "Diagnosis_appointmentId_fkey"
      FOREIGN KEY ("appointmentId") REFERENCES "public"."Appointment"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Diagnosis_dentalRecordId_fkey') THEN
    ALTER TABLE "public"."Diagnosis"
      ADD CONSTRAINT "Diagnosis_dentalRecordId_fkey"
      FOREIGN KEY ("dentalRecordId") REFERENCES "public"."DentalRecord"("id")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Treatment_dentalRecordId_fkey') THEN
    ALTER TABLE "public"."Treatment"
      ADD CONSTRAINT "Treatment_dentalRecordId_fkey"
      FOREIGN KEY ("dentalRecordId") REFERENCES "public"."DentalRecord"("id")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Invoice_treatmentPlanId_fkey') THEN
    ALTER TABLE "public"."Invoice"
      ADD CONSTRAINT "Invoice_treatmentPlanId_fkey"
      FOREIGN KEY ("treatmentPlanId") REFERENCES "public"."TreatmentPlan"("id")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Notification_userId_fkey') THEN
    ALTER TABLE "public"."Notification"
      ADD CONSTRAINT "Notification_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "public"."User"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END
$$;
