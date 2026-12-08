/*
  Reconciliation migration for existing database objects.

  Diagnosis and Medicine already exist in the live PostgreSQL database,
  but they are missing from the previous Prisma migration history.

  This migration is intentionally idempotent:
  - It creates the tables when they do not exist.
  - It creates indexes when they do not exist.
  - It creates foreign keys only when they do not exist.

  This allows Prisma Migrate to reproduce the database structure
  correctly in the shadow database without destroying existing data.
*/


-- ============================================================
-- Diagnosis
-- ============================================================

CREATE TABLE IF NOT EXISTS "public"."Diagnosis" (
    "id" SERIAL NOT NULL,
    "patientId" INTEGER NOT NULL,
    "dentalRecordId" INTEGER,
    "dentistId" INTEGER NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Diagnosis_pkey" PRIMARY KEY ("id")
);


-- ============================================================
-- Medicine
-- ============================================================

CREATE TABLE IF NOT EXISTS "public"."Medicine" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "dosage" TEXT,
    "description" TEXT,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "unitPrice" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Medicine_pkey" PRIMARY KEY ("id")
);


-- ============================================================
-- Diagnosis indexes
-- ============================================================

CREATE INDEX IF NOT EXISTS "Diagnosis_dentistId_idx"
ON "public"."Diagnosis"("dentistId");

CREATE INDEX IF NOT EXISTS "Diagnosis_patientId_idx"
ON "public"."Diagnosis"("patientId");


-- ============================================================
-- Medicine indexes
-- ============================================================

CREATE INDEX IF NOT EXISTS "Medicine_name_idx"
ON "public"."Medicine"("name");

CREATE UNIQUE INDEX IF NOT EXISTS "Medicine_name_key"
ON "public"."Medicine"("name");


-- ============================================================
-- Diagnosis foreign key:
-- dentalRecordId -> DentalRecord.id
-- ============================================================

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'Diagnosis_dentalRecordId_fkey'
    ) THEN
        ALTER TABLE "public"."Diagnosis"
        ADD CONSTRAINT "Diagnosis_dentalRecordId_fkey"
        FOREIGN KEY ("dentalRecordId")
        REFERENCES "public"."DentalRecord"("id")
        ON DELETE SET NULL
        ON UPDATE CASCADE;
    END IF;
END
$$;


-- ============================================================
-- Diagnosis foreign key:
-- dentistId -> Dentist.id
-- ============================================================

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'Diagnosis_dentistId_fkey'
    ) THEN
        ALTER TABLE "public"."Diagnosis"
        ADD CONSTRAINT "Diagnosis_dentistId_fkey"
        FOREIGN KEY ("dentistId")
        REFERENCES "public"."Dentist"("id")
        ON DELETE RESTRICT
        ON UPDATE CASCADE;
    END IF;
END
$$;


-- ============================================================
-- Diagnosis foreign key:
-- patientId -> Patient.id
-- ============================================================

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'Diagnosis_patientId_fkey'
    ) THEN
        ALTER TABLE "public"."Diagnosis"
        ADD CONSTRAINT "Diagnosis_patientId_fkey"
        FOREIGN KEY ("patientId")
        REFERENCES "public"."Patient"("id")
        ON DELETE RESTRICT
        ON UPDATE CASCADE;
    END IF;
END
$$;

