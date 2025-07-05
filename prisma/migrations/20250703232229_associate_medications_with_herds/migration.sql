/*
  Warnings:

  - You are about to drop the column `teamId` on the `Medication` table. All the data in the column will be lost.
  - Added the required column `herdId` to the `Medication` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Medication" DROP CONSTRAINT "Medication_teamId_fkey";

-- DropIndex
DROP INDEX "Medication_teamId_idx";

-- AlterTable
ALTER TABLE "Medication" DROP COLUMN "teamId",
ADD COLUMN     "herdId" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "Medication_herdId_idx" ON "Medication"("herdId");

-- AddForeignKey
ALTER TABLE "Medication" ADD CONSTRAINT "Medication_herdId_fkey" FOREIGN KEY ("herdId") REFERENCES "Herd"("id") ON DELETE CASCADE ON UPDATE CASCADE;
