/*
  Warnings:

  - You are about to drop the column `herdId` on the `Medication` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Medication" DROP CONSTRAINT "Medication_herdId_fkey";

-- DropIndex
DROP INDEX "Medication_herdId_idx";

-- AlterTable
ALTER TABLE "Medication" DROP COLUMN "herdId",
ADD COLUMN     "teamId" TEXT NOT NULL DEFAULT 'Team',
ALTER COLUMN "type" DROP NOT NULL,
ALTER COLUMN "dosageForm" DROP NOT NULL,
ALTER COLUMN "dosageInstructions" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "Medication_teamId_idx" ON "Medication"("teamId");

-- AddForeignKey
ALTER TABLE "Medication" ADD CONSTRAINT "Medication_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;
