-- Restore the Branch structures previously removed by the session migration.
ALTER TABLE "public"."Branch"
ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true;

CREATE INDEX "Branch_tenantId_idx"
ON "public"."Branch"("tenantId" ASC);
