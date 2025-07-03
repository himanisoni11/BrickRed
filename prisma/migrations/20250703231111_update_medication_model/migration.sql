/*
  Warnings:

  - You are about to drop the column `licenseId` on the `UserLicense` table. All the data in the column will be lost.
  - You are about to drop the column `role` on the `UserLocation` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[userId,purchasedLicenseId]` on the table `UserLicense` will be added. If there are existing duplicate values, this will fail.
  - Changed the type of `renewalPeriod` on the `License` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Added the required column `teamRoleId` to the `TeamMember` table without a default value. This is not possible if the table is not empty.
  - Added the required column `purchasedLicenseId` to the `UserLicense` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "EventType" AS ENUM ('member_created', 'member_removed', 'invitation_created', 'inviation_removed', 'alerts_created');

-- CreateEnum
CREATE TYPE "RenewalPeriod" AS ENUM ('MONTHLY', 'QUARTERLY', 'SEMIANNUALLY', 'ANNUALLY', 'BIANNUALLY');

-- CreateEnum
CREATE TYPE "LicenseStatus" AS ENUM ('ACTIVE', 'EXPIRED', 'SUSPENDED', 'PENDING');

-- CreateEnum
CREATE TYPE "Action" AS ENUM ('CREATE', 'READ', 'UPDATE', 'DELETE', 'LEAVE');

-- CreateEnum
CREATE TYPE "Resource" AS ENUM ('TEAM', 'TEAM_MEMBER', 'TEAM_INVITATION', 'TEAM_SSO', 'TEAM_DSYNC', 'TEAM_AUDIT_LOG', 'TEAM_WEBHOOK', 'TEAM_PAYMENTS', 'TEAM_LICENSES', 'TEAM_API_KEY', 'LOCATION', 'LICENSE', 'ALL');

-- CreateEnum
CREATE TYPE "NotificationStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'PENDING', 'ARCHIVED', 'DELETED');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('SUCCESS', 'ERROR', 'WARNING', 'INFO');

-- CreateEnum
CREATE TYPE "NotificationPosition" AS ENUM ('TOP_RIGHT', 'TOP_LEFT', 'BOTTOM_RIGHT', 'BOTTOM_LEFT', 'TOP_CENTER', 'BOTTOM_CENTER');

-- CreateEnum
CREATE TYPE "DigestFrequency" AS ENUM ('NEVER', 'HOURLY', 'DAILY', 'WEEKLY');

-- CreateEnum
CREATE TYPE "DeviceStatus" AS ENUM ('ONLINE', 'OFFLINE', 'MAINTENANCE', 'ERROR');

-- CreateEnum
CREATE TYPE "DeviceType" AS ENUM ('CAMERA', 'SENSOR', 'ACCESS_CONTROL', 'OTHER');

-- CreateEnum
CREATE TYPE "ReportType" AS ENUM ('COMPLIANCE_SUMMARY', 'VIOLATION_TREND', 'REPEAT_OFFENDERS_ANALYSIS', 'ZONE_LOCATION_ANALYSIS');

-- CreateEnum
CREATE TYPE "ReportFormat" AS ENUM ('PDF', 'EXCEL', 'CSV');

-- CreateEnum
CREATE TYPE "DetectionStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'MODIFIED');

-- CreateEnum
CREATE TYPE "Severity" AS ENUM ('NOT_SET', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- CreateEnum
CREATE TYPE "Sex" AS ENUM ('Male', 'Female');

-- CreateEnum
CREATE TYPE "AnimalStatus" AS ENUM ('Active', 'Sold', 'Deceased', 'Cull');

-- CreateEnum
CREATE TYPE "HealthRecordType" AS ENUM ('Vaccination', 'Treatment', 'Illness', 'Injury', 'Procedure');

-- CreateEnum
CREATE TYPE "BreedingType" AS ENUM ('Natural', 'AI', 'ET');

-- CreateEnum
CREATE TYPE "CalvingEase" AS ENUM ('Easy', 'Moderate', 'Difficult', 'Assisted', 'CSection');

-- CreateEnum
CREATE TYPE "PregnancyStatus" AS ENUM ('Pregnant', 'Open', 'Aborted', 'Unknown');

-- DropForeignKey
ALTER TABLE "License" DROP CONSTRAINT "License_userLocationId_fkey";

-- DropForeignKey
ALTER TABLE "UserLicense" DROP CONSTRAINT "UserLicense_licenseId_fkey";

-- DropIndex
DROP INDEX "UserLicense_licenseId_idx";

-- DropIndex
DROP INDEX "UserLicense_userId_licenseId_key";

-- AlterTable
ALTER TABLE "License" ADD COLUMN     "features" TEXT[],
ADD COLUMN     "licenseTypeId" TEXT,
ADD COLUMN     "maxLocations" INTEGER,
ADD COLUMN     "maxUsers" INTEGER,
ADD COLUMN     "status" "LicenseStatus" NOT NULL DEFAULT 'ACTIVE',
ADD COLUMN     "vmIPAddress" TEXT,
DROP COLUMN "renewalPeriod",
ADD COLUMN     "renewalPeriod" "RenewalPeriod" NOT NULL;

-- AlterTable
ALTER TABLE "Team" ADD COLUMN     "tenantTypeId" TEXT,
ADD COLUMN     "useHerdManagement" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "useVendors" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "TeamMember" ADD COLUMN     "teamRoleId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "phone" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "UserLicense" DROP COLUMN "licenseId",
ADD COLUMN     "purchasedLicenseId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "UserLocation" DROP COLUMN "role";

-- CreateTable
CREATE TABLE "PurchasedLicense" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "licenseId" TEXT NOT NULL,
    "purchasedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),
    "metadata" JSONB,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastRenewalDate" TIMESTAMP(3),
    "nextRenewalDate" TIMESTAMP(3),
    "notes" TEXT,

    CONSTRAINT "PurchasedLicense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LocationLicense" (
    "id" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "purchasedLicenseId" TEXT NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "LocationLicense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Livestock" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "icon" TEXT,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Livestock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TeamLivestockItem" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "livestockId" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TeamLivestockItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TeamRole" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,

    CONSTRAINT "TeamRole_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RolePermission" (
    "id" SERIAL NOT NULL,
    "resource" "Resource" NOT NULL,
    "teamRoleId" TEXT NOT NULL,
    "action" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "RolePermission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Theme" (
    "primaryColor" TEXT NOT NULL DEFAULT '#16355D',
    "secondaryColor" TEXT NOT NULL DEFAULT '#BA2025',
    "logo" TEXT,
    "teamId" TEXT NOT NULL,
    "id" SERIAL NOT NULL,

    CONSTRAINT "Theme_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TenantType" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TenantType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "title" TEXT,
    "teamId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),
    "isGlobal" BOOLEAN NOT NULL DEFAULT false,
    "metadata" JSONB,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NotificationRead" (
    "id" TEXT NOT NULL,
    "notificationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "readAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NotificationRead_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LicenseType" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "description" TEXT,
    "metadataSchema" JSONB,

    CONSTRAINT "LicenseType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Zone" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "locationId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Zone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Device" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "deviceType" "DeviceType" NOT NULL,
    "serialNumber" TEXT,
    "model" TEXT,
    "manufacturer" TEXT,
    "ipAddress" TEXT,
    "macAddress" TEXT,
    "firmwareVersion" TEXT,
    "status" "DeviceStatus" NOT NULL DEFAULT 'OFFLINE',
    "zoneId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastPing" TIMESTAMP(3),
    "config" JSONB,

    CONSTRAINT "Device_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FilterDevice" (
    "id" TEXT NOT NULL,
    "filterId" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FilterDevice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PPECompliance" (
    "id" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "filterId" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "compliances" JSONB,
    "imageUrl" TEXT,
    "severity" "Severity" NOT NULL DEFAULT 'NOT_SET',
    "statusId" TEXT,
    "comments" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PPECompliance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TeamComplianceStatus" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "color" TEXT,
    "icon" TEXT,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "order" INTEGER NOT NULL DEFAULT 0,
    "teamId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TeamComplianceStatus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DevicePPE" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "teamPPEItemId" TEXT NOT NULL,

    CONSTRAINT "DevicePPE_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PPEItem" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PPEItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TeamPPEItem" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "ppeItemId" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TeamPPEItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Report" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "teamId" TEXT NOT NULL,
    "type" "ReportType" NOT NULL DEFAULT 'COMPLIANCE_SUMMARY',
    "formats" "ReportFormat"[] DEFAULT ARRAY['PDF']::"ReportFormat"[],
    "filePath" TEXT,
    "fileSize" INTEGER,
    "pages" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "generatedOn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReportDownload" (
    "id" TEXT NOT NULL,
    "reportId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "downloadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReportDownload_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReportParameter" (
    "id" TEXT NOT NULL,
    "reportId" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "locationId" TEXT,
    "zoneId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReportParameter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Webhook" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "eventTypes" "EventType"[],
    "teamId" TEXT NOT NULL,
    "teamMemberId" TEXT NOT NULL,

    CONSTRAINT "Webhook_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Vendor" (
    "id" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "contactName" TEXT NOT NULL,
    "contactEmail" TEXT NOT NULL,
    "contactPhone" TEXT NOT NULL,
    "address" JSONB NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notes" TEXT,

    CONSTRAINT "Vendor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VendorLivestock" (
    "id" TEXT NOT NULL,
    "vendorId" TEXT NOT NULL,
    "livestockId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "VendorLivestock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LocationVendor" (
    "id" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "vendorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "LocationVendor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LivestockDetection" (
    "id" TEXT NOT NULL,
    "vendorId" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "filterId" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "filterRunTimeMs" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "manualCount" INTEGER,
    "averageConfidence" DOUBLE PRECISION NOT NULL,
    "status" "DetectionStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LivestockDetection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnimalHM" (
    "id" TEXT NOT NULL,
    "tagNumber" TEXT NOT NULL,
    "name" TEXT,
    "sex" "Sex" NOT NULL,
    "dateOfBirth" TIMESTAMP(3) NOT NULL,
    "status" "AnimalStatus" NOT NULL DEFAULT 'Active',
    "notes" TEXT,
    "acquisitionDate" TIMESTAMP(3),
    "acquisitionCost" DOUBLE PRECISION,
    "saleDate" TIMESTAMP(3),
    "salePrice" DOUBLE PRECISION,
    "causeOfDeath" TEXT,
    "birthWeight" DOUBLE PRECISION,
    "weaningWeight" DOUBLE PRECISION,
    "yearlingWeight" DOUBLE PRECISION,
    "currentWeight" DOUBLE PRECISION,
    "imageUrl" TEXT,
    "breedId" TEXT,
    "damId" TEXT,
    "sireId" TEXT,
    "currentPastureId" TEXT,
    "teamId" TEXT NOT NULL,
    "herdId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AnimalHM_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Breed" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Breed_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pasture" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "location" TEXT,
    "sizeAcres" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Pasture_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HealthRecord" (
    "id" TEXT NOT NULL,
    "recordDate" TIMESTAMP(3) NOT NULL,
    "type" "HealthRecordType" NOT NULL,
    "diagnosis" TEXT,
    "notes" TEXT,
    "cost" DOUBLE PRECISION,
    "administeredBy" TEXT,
    "withdrawalDate" TIMESTAMP(3),
    "animalId" TEXT NOT NULL,
    "medicationId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HealthRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Medication" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "dosageForm" TEXT NOT NULL,
    "dosageInstructions" TEXT NOT NULL,
    "withdrawalPeriod" TEXT,
    "supplier" TEXT,
    "inventory" INTEGER,
    "purchaseDate" TIMESTAMP(3),
    "expirationDate" TIMESTAMP(3),
    "notes" TEXT,
    "teamId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Medication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WeightRecord" (
    "id" TEXT NOT NULL,
    "recordDate" TIMESTAMP(3) NOT NULL,
    "weightLbs" DOUBLE PRECISION NOT NULL,
    "notes" TEXT,
    "animalId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WeightRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BreedingRecord" (
    "id" TEXT NOT NULL,
    "breedingDate" TIMESTAMP(3) NOT NULL,
    "breedingType" "BreedingType" NOT NULL,
    "expectedCalvingDate" TIMESTAMP(3),
    "pregnancyCheckDate" TIMESTAMP(3),
    "pregnancyStatus" "PregnancyStatus",
    "calvingDate" TIMESTAMP(3),
    "calvingEase" "CalvingEase",
    "calvingNotes" TEXT,
    "cowId" TEXT NOT NULL,
    "sireId" TEXT NOT NULL,
    "calfId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BreedingRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Herd" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "teamId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Herd_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_NotificationToUser" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_NotificationToUser_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "PurchasedLicense_teamId_idx" ON "PurchasedLicense"("teamId");

-- CreateIndex
CREATE INDEX "PurchasedLicense_licenseId_idx" ON "PurchasedLicense"("licenseId");

-- CreateIndex
CREATE INDEX "PurchasedLicense_expiresAt_idx" ON "PurchasedLicense"("expiresAt");

-- CreateIndex
CREATE INDEX "PurchasedLicense_isActive_idx" ON "PurchasedLicense"("isActive");

-- CreateIndex
CREATE INDEX "LocationLicense_locationId_idx" ON "LocationLicense"("locationId");

-- CreateIndex
CREATE INDEX "LocationLicense_purchasedLicenseId_idx" ON "LocationLicense"("purchasedLicenseId");

-- CreateIndex
CREATE UNIQUE INDEX "LocationLicense_locationId_purchasedLicenseId_key" ON "LocationLicense"("locationId", "purchasedLicenseId");

-- CreateIndex
CREATE UNIQUE INDEX "Livestock_name_key" ON "Livestock"("name");

-- CreateIndex
CREATE INDEX "TeamLivestockItem_teamId_idx" ON "TeamLivestockItem"("teamId");

-- CreateIndex
CREATE INDEX "TeamLivestockItem_livestockId_idx" ON "TeamLivestockItem"("livestockId");

-- CreateIndex
CREATE UNIQUE INDEX "TeamLivestockItem_teamId_livestockId_key" ON "TeamLivestockItem"("teamId", "livestockId");

-- CreateIndex
CREATE INDEX "TeamRole_teamId_idx" ON "TeamRole"("teamId");

-- CreateIndex
CREATE INDEX "RolePermission_teamRoleId_idx" ON "RolePermission"("teamRoleId");

-- CreateIndex
CREATE UNIQUE INDEX "Theme_teamId_key" ON "Theme"("teamId");

-- CreateIndex
CREATE UNIQUE INDEX "TenantType_name_key" ON "TenantType"("name");

-- CreateIndex
CREATE INDEX "Notification_teamId_idx" ON "Notification"("teamId");

-- CreateIndex
CREATE INDEX "Notification_createdAt_idx" ON "Notification"("createdAt");

-- CreateIndex
CREATE INDEX "Notification_status_idx" ON "Notification"("status");

-- CreateIndex
CREATE INDEX "NotificationRead_notificationId_idx" ON "NotificationRead"("notificationId");

-- CreateIndex
CREATE INDEX "NotificationRead_userId_idx" ON "NotificationRead"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "NotificationRead_notificationId_userId_key" ON "NotificationRead"("notificationId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "LicenseType_name_key" ON "LicenseType"("name");

-- CreateIndex
CREATE INDEX "Zone_locationId_idx" ON "Zone"("locationId");

-- CreateIndex
CREATE UNIQUE INDEX "Zone_locationId_name_key" ON "Zone"("locationId", "name");

-- CreateIndex
CREATE INDEX "Device_zoneId_idx" ON "Device"("zoneId");

-- CreateIndex
CREATE INDEX "Device_status_idx" ON "Device"("status");

-- CreateIndex
CREATE INDEX "Device_deviceType_idx" ON "Device"("deviceType");

-- CreateIndex
CREATE UNIQUE INDEX "FilterDevice_filterId_key" ON "FilterDevice"("filterId");

-- CreateIndex
CREATE UNIQUE INDEX "FilterDevice_deviceId_key" ON "FilterDevice"("deviceId");

-- CreateIndex
CREATE INDEX "FilterDevice_filterId_idx" ON "FilterDevice"("filterId");

-- CreateIndex
CREATE INDEX "PPECompliance_workerId_idx" ON "PPECompliance"("workerId");

-- CreateIndex
CREATE INDEX "PPECompliance_filterId_idx" ON "PPECompliance"("filterId");

-- CreateIndex
CREATE INDEX "PPECompliance_timestamp_idx" ON "PPECompliance"("timestamp");

-- CreateIndex
CREATE INDEX "PPECompliance_statusId_idx" ON "PPECompliance"("statusId");

-- CreateIndex
CREATE INDEX "TeamComplianceStatus_teamId_idx" ON "TeamComplianceStatus"("teamId");

-- CreateIndex
CREATE UNIQUE INDEX "TeamComplianceStatus_teamId_code_key" ON "TeamComplianceStatus"("teamId", "code");

-- CreateIndex
CREATE INDEX "DevicePPE_deviceId_idx" ON "DevicePPE"("deviceId");

-- CreateIndex
CREATE INDEX "DevicePPE_teamPPEItemId_idx" ON "DevicePPE"("teamPPEItemId");

-- CreateIndex
CREATE UNIQUE INDEX "DevicePPE_deviceId_teamPPEItemId_key" ON "DevicePPE"("deviceId", "teamPPEItemId");

-- CreateIndex
CREATE UNIQUE INDEX "PPEItem_name_key" ON "PPEItem"("name");

-- CreateIndex
CREATE INDEX "TeamPPEItem_teamId_idx" ON "TeamPPEItem"("teamId");

-- CreateIndex
CREATE INDEX "TeamPPEItem_ppeItemId_idx" ON "TeamPPEItem"("ppeItemId");

-- CreateIndex
CREATE UNIQUE INDEX "TeamPPEItem_teamId_ppeItemId_key" ON "TeamPPEItem"("teamId", "ppeItemId");

-- CreateIndex
CREATE INDEX "Report_teamId_idx" ON "Report"("teamId");

-- CreateIndex
CREATE INDEX "Report_type_idx" ON "Report"("type");

-- CreateIndex
CREATE INDEX "Report_generatedOn_idx" ON "Report"("generatedOn");

-- CreateIndex
CREATE INDEX "ReportDownload_reportId_idx" ON "ReportDownload"("reportId");

-- CreateIndex
CREATE INDEX "ReportDownload_userId_idx" ON "ReportDownload"("userId");

-- CreateIndex
CREATE INDEX "ReportDownload_downloadedAt_idx" ON "ReportDownload"("downloadedAt");

-- CreateIndex
CREATE UNIQUE INDEX "ReportParameter_reportId_key" ON "ReportParameter"("reportId");

-- CreateIndex
CREATE INDEX "ReportParameter_reportId_idx" ON "ReportParameter"("reportId");

-- CreateIndex
CREATE INDEX "Webhook_teamId_idx" ON "Webhook"("teamId");

-- CreateIndex
CREATE INDEX "Webhook_teamMemberId_idx" ON "Webhook"("teamMemberId");

-- CreateIndex
CREATE INDEX "VendorLivestock_vendorId_idx" ON "VendorLivestock"("vendorId");

-- CreateIndex
CREATE INDEX "VendorLivestock_livestockId_idx" ON "VendorLivestock"("livestockId");

-- CreateIndex
CREATE UNIQUE INDEX "VendorLivestock_vendorId_livestockId_key" ON "VendorLivestock"("vendorId", "livestockId");

-- CreateIndex
CREATE INDEX "LocationVendor_locationId_idx" ON "LocationVendor"("locationId");

-- CreateIndex
CREATE INDEX "LocationVendor_vendorId_idx" ON "LocationVendor"("vendorId");

-- CreateIndex
CREATE UNIQUE INDEX "LocationVendor_locationId_vendorId_key" ON "LocationVendor"("locationId", "vendorId");

-- CreateIndex
CREATE INDEX "LivestockDetection_teamId_idx" ON "LivestockDetection"("teamId");

-- CreateIndex
CREATE INDEX "LivestockDetection_vendorId_idx" ON "LivestockDetection"("vendorId");

-- CreateIndex
CREATE INDEX "LivestockDetection_filterId_idx" ON "LivestockDetection"("filterId");

-- CreateIndex
CREATE INDEX "LivestockDetection_timestamp_idx" ON "LivestockDetection"("timestamp");

-- CreateIndex
CREATE INDEX "LivestockDetection_type_idx" ON "LivestockDetection"("type");

-- CreateIndex
CREATE INDEX "LivestockDetection_status_idx" ON "LivestockDetection"("status");

-- CreateIndex
CREATE UNIQUE INDEX "AnimalHM_tagNumber_key" ON "AnimalHM"("tagNumber");

-- CreateIndex
CREATE INDEX "AnimalHM_teamId_idx" ON "AnimalHM"("teamId");

-- CreateIndex
CREATE INDEX "AnimalHM_herdId_idx" ON "AnimalHM"("herdId");

-- CreateIndex
CREATE UNIQUE INDEX "Breed_name_key" ON "Breed"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Pasture_name_key" ON "Pasture"("name");

-- CreateIndex
CREATE INDEX "Medication_teamId_idx" ON "Medication"("teamId");

-- CreateIndex
CREATE UNIQUE INDEX "BreedingRecord_calfId_key" ON "BreedingRecord"("calfId");

-- CreateIndex
CREATE UNIQUE INDEX "Herd_name_key" ON "Herd"("name");

-- CreateIndex
CREATE INDEX "Herd_teamId_idx" ON "Herd"("teamId");

-- CreateIndex
CREATE INDEX "_NotificationToUser_B_index" ON "_NotificationToUser"("B");

-- CreateIndex
CREATE INDEX "License_teamId_idx" ON "License"("teamId");

-- CreateIndex
CREATE INDEX "License_status_idx" ON "License"("status");

-- CreateIndex
CREATE INDEX "License_licenseTypeId_idx" ON "License"("licenseTypeId");

-- CreateIndex
CREATE INDEX "Team_tenantTypeId_idx" ON "Team"("tenantTypeId");

-- CreateIndex
CREATE INDEX "UserLicense_purchasedLicenseId_idx" ON "UserLicense"("purchasedLicenseId");

-- CreateIndex
CREATE UNIQUE INDEX "UserLicense_userId_purchasedLicenseId_key" ON "UserLicense"("userId", "purchasedLicenseId");

-- RenameForeignKey
ALTER TABLE "jackson_index" RENAME CONSTRAINT "jackson_index_storeKey_fkey" TO "FK_937b040fb2592b4671cbde09e83";

-- AddForeignKey
ALTER TABLE "License" ADD CONSTRAINT "License_licenseTypeId_fkey" FOREIGN KEY ("licenseTypeId") REFERENCES "LicenseType"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PurchasedLicense" ADD CONSTRAINT "PurchasedLicense_licenseId_fkey" FOREIGN KEY ("licenseId") REFERENCES "License"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PurchasedLicense" ADD CONSTRAINT "PurchasedLicense_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LocationLicense" ADD CONSTRAINT "LocationLicense_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LocationLicense" ADD CONSTRAINT "LocationLicense_purchasedLicenseId_fkey" FOREIGN KEY ("purchasedLicenseId") REFERENCES "PurchasedLicense"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Team" ADD CONSTRAINT "Team_tenantTypeId_fkey" FOREIGN KEY ("tenantTypeId") REFERENCES "TenantType"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeamMember" ADD CONSTRAINT "TeamMember_teamRoleId_fkey" FOREIGN KEY ("teamRoleId") REFERENCES "TeamRole"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserLicense" ADD CONSTRAINT "UserLicense_purchasedLicenseId_fkey" FOREIGN KEY ("purchasedLicenseId") REFERENCES "PurchasedLicense"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeamLivestockItem" ADD CONSTRAINT "TeamLivestockItem_livestockId_fkey" FOREIGN KEY ("livestockId") REFERENCES "Livestock"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeamLivestockItem" ADD CONSTRAINT "TeamLivestockItem_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeamRole" ADD CONSTRAINT "TeamRole_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RolePermission" ADD CONSTRAINT "RolePermission_teamRoleId_fkey" FOREIGN KEY ("teamRoleId") REFERENCES "TeamRole"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Theme" ADD CONSTRAINT "Theme_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NotificationRead" ADD CONSTRAINT "NotificationRead_notificationId_fkey" FOREIGN KEY ("notificationId") REFERENCES "Notification"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NotificationRead" ADD CONSTRAINT "NotificationRead_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Zone" ADD CONSTRAINT "Zone_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Device" ADD CONSTRAINT "Device_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "Zone"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FilterDevice" ADD CONSTRAINT "FilterDevice_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PPECompliance" ADD CONSTRAINT "PPECompliance_filterId_fkey" FOREIGN KEY ("filterId") REFERENCES "FilterDevice"("filterId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PPECompliance" ADD CONSTRAINT "PPECompliance_statusId_fkey" FOREIGN KEY ("statusId") REFERENCES "TeamComplianceStatus"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeamComplianceStatus" ADD CONSTRAINT "TeamComplianceStatus_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DevicePPE" ADD CONSTRAINT "DevicePPE_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DevicePPE" ADD CONSTRAINT "DevicePPE_teamPPEItemId_fkey" FOREIGN KEY ("teamPPEItemId") REFERENCES "TeamPPEItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeamPPEItem" ADD CONSTRAINT "TeamPPEItem_ppeItemId_fkey" FOREIGN KEY ("ppeItemId") REFERENCES "PPEItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeamPPEItem" ADD CONSTRAINT "TeamPPEItem_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReportDownload" ADD CONSTRAINT "ReportDownload_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "Report"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReportDownload" ADD CONSTRAINT "ReportDownload_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReportParameter" ADD CONSTRAINT "ReportParameter_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "Report"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Webhook" ADD CONSTRAINT "Webhook_teamMemberId_fkey" FOREIGN KEY ("teamMemberId") REFERENCES "TeamMember"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Webhook" ADD CONSTRAINT "Webhook_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VendorLivestock" ADD CONSTRAINT "VendorLivestock_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VendorLivestock" ADD CONSTRAINT "VendorLivestock_livestockId_fkey" FOREIGN KEY ("livestockId") REFERENCES "Livestock"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LocationVendor" ADD CONSTRAINT "LocationVendor_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LocationVendor" ADD CONSTRAINT "LocationVendor_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LivestockDetection" ADD CONSTRAINT "LivestockDetection_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LivestockDetection" ADD CONSTRAINT "LivestockDetection_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LivestockDetection" ADD CONSTRAINT "LivestockDetection_filterId_fkey" FOREIGN KEY ("filterId") REFERENCES "FilterDevice"("filterId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimalHM" ADD CONSTRAINT "AnimalHM_breedId_fkey" FOREIGN KEY ("breedId") REFERENCES "Breed"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimalHM" ADD CONSTRAINT "AnimalHM_damId_fkey" FOREIGN KEY ("damId") REFERENCES "AnimalHM"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimalHM" ADD CONSTRAINT "AnimalHM_sireId_fkey" FOREIGN KEY ("sireId") REFERENCES "AnimalHM"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimalHM" ADD CONSTRAINT "AnimalHM_currentPastureId_fkey" FOREIGN KEY ("currentPastureId") REFERENCES "Pasture"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimalHM" ADD CONSTRAINT "AnimalHM_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimalHM" ADD CONSTRAINT "AnimalHM_herdId_fkey" FOREIGN KEY ("herdId") REFERENCES "Herd"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HealthRecord" ADD CONSTRAINT "HealthRecord_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "AnimalHM"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HealthRecord" ADD CONSTRAINT "HealthRecord_medicationId_fkey" FOREIGN KEY ("medicationId") REFERENCES "Medication"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Medication" ADD CONSTRAINT "Medication_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WeightRecord" ADD CONSTRAINT "WeightRecord_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "AnimalHM"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BreedingRecord" ADD CONSTRAINT "BreedingRecord_cowId_fkey" FOREIGN KEY ("cowId") REFERENCES "AnimalHM"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BreedingRecord" ADD CONSTRAINT "BreedingRecord_sireId_fkey" FOREIGN KEY ("sireId") REFERENCES "AnimalHM"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BreedingRecord" ADD CONSTRAINT "BreedingRecord_calfId_fkey" FOREIGN KEY ("calfId") REFERENCES "AnimalHM"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Herd" ADD CONSTRAINT "Herd_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_NotificationToUser" ADD CONSTRAINT "_NotificationToUser_A_fkey" FOREIGN KEY ("A") REFERENCES "Notification"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_NotificationToUser" ADD CONSTRAINT "_NotificationToUser_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
