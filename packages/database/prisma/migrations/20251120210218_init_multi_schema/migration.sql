-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "farm_schema";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "ppe_schema";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "shared_schema";

-- CreateEnum
CREATE TYPE "shared_schema"."EventType" AS ENUM ('member_created', 'member_removed', 'invitation_created', 'inviation_removed', 'alerts_created');

-- CreateEnum
CREATE TYPE "shared_schema"."RenewalPeriod" AS ENUM ('MONTHLY', 'QUARTERLY', 'SEMIANNUALLY', 'ANNUALLY', 'BIANNUALLY');

-- CreateEnum
CREATE TYPE "shared_schema"."LicenseStatus" AS ENUM ('ACTIVE', 'EXPIRED', 'SUSPENDED', 'PENDING');

-- CreateEnum
CREATE TYPE "shared_schema"."Action" AS ENUM ('CREATE', 'READ', 'UPDATE', 'DELETE', 'LEAVE');

-- CreateEnum
CREATE TYPE "shared_schema"."Resource" AS ENUM ('TEAM', 'TEAM_MEMBER', 'TEAM_INVITATION', 'TEAM_SSO', 'TEAM_DSYNC', 'TEAM_AUDIT_LOG', 'TEAM_WEBHOOK', 'TEAM_PAYMENTS', 'TEAM_LICENSES', 'TEAM_API_KEY', 'LOCATION', 'LICENSE', 'ALL');

-- CreateEnum
CREATE TYPE "shared_schema"."Role" AS ENUM ('ADMIN', 'OWNER', 'MEMBER');

-- CreateEnum
CREATE TYPE "shared_schema"."NotificationStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'PENDING', 'ARCHIVED', 'DELETED');

-- CreateEnum
CREATE TYPE "shared_schema"."NotificationType" AS ENUM ('SUCCESS', 'ERROR', 'WARNING', 'INFO');

-- CreateEnum
CREATE TYPE "shared_schema"."NotificationPosition" AS ENUM ('TOP_RIGHT', 'TOP_LEFT', 'BOTTOM_RIGHT', 'BOTTOM_LEFT', 'TOP_CENTER', 'BOTTOM_CENTER');

-- CreateEnum
CREATE TYPE "shared_schema"."DigestFrequency" AS ENUM ('NEVER', 'HOURLY', 'DAILY', 'WEEKLY');

-- CreateEnum
CREATE TYPE "shared_schema"."DeviceStatus" AS ENUM ('ONLINE', 'OFFLINE', 'MAINTENANCE', 'ERROR');

-- CreateEnum
CREATE TYPE "shared_schema"."DeviceType" AS ENUM ('CAMERA', 'SENSOR', 'ACCESS_CONTROL', 'OTHER');

-- CreateEnum
CREATE TYPE "shared_schema"."ReportType" AS ENUM ('COMPLIANCE_SUMMARY', 'VIOLATION_TREND', 'REPEAT_OFFENDERS_ANALYSIS', 'ZONE_LOCATION_ANALYSIS');

-- CreateEnum
CREATE TYPE "shared_schema"."ReportFormat" AS ENUM ('PDF', 'EXCEL', 'CSV');

-- CreateEnum
CREATE TYPE "ppe_schema"."DetectionStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'MODIFIED');

-- CreateEnum
CREATE TYPE "ppe_schema"."Severity" AS ENUM ('NOT_SET', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- CreateEnum
CREATE TYPE "farm_schema"."Sex" AS ENUM ('Male', 'Female');

-- CreateEnum
CREATE TYPE "farm_schema"."AnimalStatus" AS ENUM ('Active', 'Sold', 'Deceased', 'Cull');

-- CreateEnum
CREATE TYPE "farm_schema"."HealthRecordType" AS ENUM ('Vaccination', 'Treatment', 'Illness', 'Injury', 'Procedure');

-- CreateEnum
CREATE TYPE "farm_schema"."BreedingType" AS ENUM ('Natural', 'AI', 'ET');

-- CreateEnum
CREATE TYPE "farm_schema"."CalvingEase" AS ENUM ('Easy', 'Moderate', 'Difficult', 'Assisted', 'CSection');

-- CreateEnum
CREATE TYPE "farm_schema"."PregnancyStatus" AS ENUM ('Pregnant', 'Open', 'Aborted', 'Unknown');

-- CreateEnum
CREATE TYPE "farm_schema"."AnimalClassification" AS ENUM ('CALF', 'STOCKER', 'FEEDER', 'OTHER');

-- CreateEnum
CREATE TYPE "farm_schema"."AnimalEventType" AS ENUM ('PURCHASE', 'SALE', 'BIRTH', 'BREEDING', 'INJURY', 'DEATH', 'WEANING', 'CASTRATE', 'BRAND', 'VACCINATION', 'TREATMENT', 'WEIGHT', 'MOVEMENT', 'TRANSFER', 'PROCESSING', 'PROCEDURE', 'PREGNANCY_CHECK', 'CALVING', 'ILLNESS', 'OTHER');

-- CreateEnum
CREATE TYPE "farm_schema"."AnimalEventLinkedRecordType" AS ENUM ('HEALTH', 'BREEDING', 'WEIGHT');

-- CreateTable
CREATE TABLE "shared_schema"."Account" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "providerAccountId" TEXT NOT NULL,
    "refresh_token" TEXT,
    "access_token" TEXT,
    "expires_at" INTEGER,
    "token_type" TEXT,
    "scope" TEXT,
    "id_token" TEXT,
    "session_state" TEXT,

    CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."ApiKey" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "hashedKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),
    "lastUsedAt" TIMESTAMP(3),

    CONSTRAINT "ApiKey_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."Invitation" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "email" TEXT,
    "role" "shared_schema"."Role" NOT NULL DEFAULT 'MEMBER',
    "token" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL,
    "invitedBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "allowedDomains" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "sentViaEmail" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Invitation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."License" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "price" DOUBLE PRECISION NOT NULL,
    "type" TEXT NOT NULL,
    "metadata" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "teamId" TEXT NOT NULL,
    "userLocationId" TEXT,
    "features" TEXT[],
    "maxLocations" INTEGER,
    "maxUsers" INTEGER,
    "vmIPAddress" TEXT,
    "status" "shared_schema"."LicenseStatus" NOT NULL DEFAULT 'ACTIVE',
    "renewalPeriod" "shared_schema"."RenewalPeriod" NOT NULL,
    "licenseTypeId" TEXT,

    CONSTRAINT "License_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."PurchasedLicense" (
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
CREATE TABLE "shared_schema"."LocationLicense" (
    "id" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "purchasedLicenseId" TEXT NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "LocationLicense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."Location" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "addressL1" TEXT NOT NULL,
    "addressL2" TEXT,
    "city" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "zip" TEXT NOT NULL,

    CONSTRAINT "Location_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."PasswordReset" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PasswordReset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."Service" (
    "id" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "features" TEXT[],
    "image" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "created" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Service_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."Price" (
    "id" TEXT NOT NULL,
    "billingScheme" TEXT NOT NULL,
    "currency" TEXT NOT NULL,
    "serviceId" TEXT NOT NULL,
    "amount" INTEGER,
    "metadata" JSONB NOT NULL,
    "type" TEXT NOT NULL,
    "created" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Price_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."Session" (
    "id" TEXT NOT NULL,
    "sessionToken" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."Subscription" (
    "id" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "priceId" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT false,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "cancelAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Subscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."Team" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "domain" TEXT,
    "defaultRole" "shared_schema"."Role" NOT NULL DEFAULT 'MEMBER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "billingId" TEXT,
    "billingProvider" TEXT,
    "tenantTypeId" TEXT,
    "useVendors" BOOLEAN NOT NULL DEFAULT false,
    "useHerdManagement" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Team_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."TeamMember" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" "shared_schema"."Role" NOT NULL DEFAULT 'MEMBER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "teamRoleId" TEXT NOT NULL,

    CONSTRAINT "TeamMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerified" TIMESTAMP(3),
    "password" TEXT,
    "image" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "invalid_login_attempts" INTEGER NOT NULL DEFAULT 0,
    "lockedAt" TIMESTAMP(3),
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL DEFAULT '',
    "phone" TEXT NOT NULL DEFAULT '',

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."UserLicense" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),
    "purchasedLicenseId" TEXT NOT NULL,

    CONSTRAINT "UserLicense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."UserLocation" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "UserLocation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."VerificationToken" (
    "identifier" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL
);

-- CreateTable
CREATE TABLE "shared_schema"."jackson_store" (
    "key" VARCHAR(1500) NOT NULL,
    "value" TEXT NOT NULL,
    "iv" VARCHAR(64),
    "tag" VARCHAR(64),
    "createdAt" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifiedAt" TIMESTAMP(6),
    "namespace" VARCHAR(256),

    CONSTRAINT "_jackson_store_key" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "shared_schema"."jackson_index" (
    "id" SERIAL NOT NULL,
    "key" VARCHAR(1500) NOT NULL,
    "storeKey" VARCHAR(1500) NOT NULL,

    CONSTRAINT "_jackson_index_id" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."jackson_ttl" (
    "key" VARCHAR(1500) NOT NULL,
    "expiresAt" BIGINT NOT NULL,

    CONSTRAINT "jackson_ttl_key" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "farm_schema"."Animal" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "locationId" TEXT NOT NULL,
    "activeAnimal" INTEGER NOT NULL DEFAULT 0,
    "inactiveAnimal" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Animal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farm_schema"."Livestock" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "icon" TEXT,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Livestock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farm_schema"."TeamLivestockItem" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "livestockId" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TeamLivestockItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."TeamRole" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,

    CONSTRAINT "TeamRole_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."RolePermission" (
    "id" SERIAL NOT NULL,
    "resource" "shared_schema"."Resource" NOT NULL,
    "teamRoleId" TEXT NOT NULL,
    "action" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "RolePermission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."Theme" (
    "primaryColor" TEXT NOT NULL DEFAULT '#16355D',
    "secondaryColor" TEXT NOT NULL DEFAULT '#BA2025',
    "logo" TEXT,
    "teamId" TEXT NOT NULL,
    "id" SERIAL NOT NULL,

    CONSTRAINT "Theme_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."TenantType" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TenantType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."Notification" (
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
CREATE TABLE "shared_schema"."NotificationRead" (
    "id" TEXT NOT NULL,
    "notificationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "readAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NotificationRead_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."LicenseType" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "description" TEXT,
    "metadataSchema" JSONB,

    CONSTRAINT "LicenseType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."Zone" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "locationId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Zone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."Device" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "deviceType" "shared_schema"."DeviceType" NOT NULL,
    "serialNumber" TEXT,
    "model" TEXT,
    "manufacturer" TEXT,
    "ipAddress" TEXT,
    "macAddress" TEXT,
    "firmwareVersion" TEXT,
    "status" "shared_schema"."DeviceStatus" NOT NULL DEFAULT 'OFFLINE',
    "zoneId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastPing" TIMESTAMP(3),
    "config" JSONB,

    CONSTRAINT "Device_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."FilterDevice" (
    "id" TEXT NOT NULL,
    "filterId" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FilterDevice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ppe_schema"."PPECompliance" (
    "id" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "filterId" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "compliances" JSONB,
    "imageUrl" TEXT,
    "severity" "ppe_schema"."Severity" NOT NULL DEFAULT 'NOT_SET',
    "statusId" TEXT,
    "comments" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PPECompliance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ppe_schema"."TeamComplianceStatus" (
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
CREATE TABLE "ppe_schema"."DevicePPE" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "teamPPEItemId" TEXT NOT NULL,

    CONSTRAINT "DevicePPE_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ppe_schema"."PPEItem" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PPEItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ppe_schema"."TeamPPEItem" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "ppeItemId" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TeamPPEItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."Report" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "teamId" TEXT NOT NULL,
    "type" "shared_schema"."ReportType" NOT NULL DEFAULT 'COMPLIANCE_SUMMARY',
    "formats" "shared_schema"."ReportFormat"[] DEFAULT ARRAY['PDF']::"shared_schema"."ReportFormat"[],
    "filePath" TEXT,
    "fileSize" INTEGER,
    "pages" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "generatedOn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."ReportDownload" (
    "id" TEXT NOT NULL,
    "reportId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "downloadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReportDownload_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."ReportParameter" (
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
CREATE TABLE "shared_schema"."Webhook" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "eventTypes" "shared_schema"."EventType"[],
    "teamId" TEXT NOT NULL,
    "teamMemberId" TEXT NOT NULL,

    CONSTRAINT "Webhook_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farm_schema"."Vendor" (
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
CREATE TABLE "farm_schema"."VendorLivestock" (
    "id" TEXT NOT NULL,
    "vendorId" TEXT NOT NULL,
    "livestockId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "VendorLivestock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farm_schema"."LocationVendor" (
    "id" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "vendorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "LocationVendor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ppe_schema"."LivestockDetection" (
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
    "status" "ppe_schema"."DetectionStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LivestockDetection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farm_schema"."AnimalHM" (
    "id" TEXT NOT NULL,
    "tagNumber" TEXT NOT NULL,
    "name" TEXT,
    "sex" "farm_schema"."Sex" NOT NULL,
    "dateOfBirth" TIMESTAMP(3) NOT NULL,
    "status" "farm_schema"."AnimalStatus" NOT NULL DEFAULT 'Active',
    "classification" "farm_schema"."AnimalClassification",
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
CREATE TABLE "farm_schema"."Breed" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Breed_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farm_schema"."Pasture" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "location" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "sizeAcres" DOUBLE PRECISION,
    "currentCapacity" INTEGER,
    "maxCapacity" INTEGER,
    "notes" TEXT,
    "teamId" TEXT NOT NULL,
    "zoneId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Pasture_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farm_schema"."HealthRecord" (
    "id" TEXT NOT NULL,
    "recordDate" TIMESTAMP(3) NOT NULL,
    "type" "farm_schema"."HealthRecordType" NOT NULL,
    "diagnosis" TEXT,
    "notes" TEXT,
    "cost" DOUBLE PRECISION,
    "administeredBy" TEXT,
    "withdrawalDate" TIMESTAMP(3),
    "animalId" TEXT NOT NULL,
    "medicationId" TEXT,
    "animalEventId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HealthRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farm_schema"."Medication" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT,
    "dosageForm" TEXT,
    "dosageInstructions" TEXT,
    "withdrawalPeriod" TEXT,
    "supplier" TEXT,
    "inventory" INTEGER,
    "purchaseDate" TIMESTAMP(3),
    "expirationDate" TIMESTAMP(3),
    "notes" TEXT,
    "teamId" TEXT NOT NULL DEFAULT 'Team',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Medication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farm_schema"."WeightRecord" (
    "id" TEXT NOT NULL,
    "recordDate" TIMESTAMP(3) NOT NULL,
    "weightLbs" DOUBLE PRECISION NOT NULL,
    "notes" TEXT,
    "animalId" TEXT NOT NULL,
    "animalEventId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WeightRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farm_schema"."BreedingRecord" (
    "id" TEXT NOT NULL,
    "breedingDate" TIMESTAMP(3) NOT NULL,
    "breedingType" "farm_schema"."BreedingType" NOT NULL,
    "expectedCalvingDate" TIMESTAMP(3),
    "pregnancyCheckDate" TIMESTAMP(3),
    "pregnancyStatus" "farm_schema"."PregnancyStatus",
    "notes" TEXT,
    "calvingDate" TIMESTAMP(3),
    "calvingEase" "farm_schema"."CalvingEase",
    "calvingNotes" TEXT,
    "cowId" TEXT NOT NULL,
    "sireId" TEXT NOT NULL,
    "calfId" TEXT,
    "animalEventId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BreedingRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farm_schema"."Herd" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "teamId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Herd_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farm_schema"."AnimalEvent" (
    "id" TEXT NOT NULL,
    "eventDate" TIMESTAMP(3) NOT NULL,
    "eventType" "farm_schema"."AnimalEventType" NOT NULL,
    "notes" TEXT,
    "cost" DOUBLE PRECISION,
    "revenue" DOUBLE PRECISION,
    "animalId" TEXT NOT NULL,
    "batchEventId" TEXT,
    "pastureId" TEXT,
    "metadata" JSONB,
    "recordType" "farm_schema"."AnimalEventLinkedRecordType",
    "recordId" TEXT,
    "recordedBy" TEXT,
    "teamId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AnimalEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farm_schema"."BatchEvent" (
    "id" TEXT NOT NULL,
    "eventDate" TIMESTAMP(3) NOT NULL,
    "eventType" "farm_schema"."AnimalEventType" NOT NULL,
    "description" TEXT,
    "notes" TEXT,
    "pastureId" TEXT,
    "recordedBy" TEXT,
    "metadata" JSONB,
    "teamId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BatchEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farm_schema"."BalanceSheetEntry" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "value" DOUBLE PRECISION NOT NULL,
    "description" TEXT,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BalanceSheetEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farm_schema"."AssetValuation" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "assetType" TEXT NOT NULL,
    "value" DOUBLE PRECISION NOT NULL,
    "source" TEXT,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AssetValuation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shared_schema"."_NotificationToUser" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_NotificationToUser_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "Account_userId_idx" ON "shared_schema"."Account"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Account_provider_providerAccountId_key" ON "shared_schema"."Account"("provider", "providerAccountId");

-- CreateIndex
CREATE UNIQUE INDEX "ApiKey_hashedKey_key" ON "shared_schema"."ApiKey"("hashedKey");

-- CreateIndex
CREATE INDEX "ApiKey_teamId_idx" ON "shared_schema"."ApiKey"("teamId");

-- CreateIndex
CREATE UNIQUE INDEX "Invitation_token_key" ON "shared_schema"."Invitation"("token");

-- CreateIndex
CREATE INDEX "Invitation_email_idx" ON "shared_schema"."Invitation"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Invitation_teamId_email_key" ON "shared_schema"."Invitation"("teamId", "email");

-- CreateIndex
CREATE INDEX "License_teamId_idx" ON "shared_schema"."License"("teamId");

-- CreateIndex
CREATE INDEX "License_status_idx" ON "shared_schema"."License"("status");

-- CreateIndex
CREATE INDEX "License_licenseTypeId_idx" ON "shared_schema"."License"("licenseTypeId");

-- CreateIndex
CREATE INDEX "PurchasedLicense_teamId_idx" ON "shared_schema"."PurchasedLicense"("teamId");

-- CreateIndex
CREATE INDEX "PurchasedLicense_licenseId_idx" ON "shared_schema"."PurchasedLicense"("licenseId");

-- CreateIndex
CREATE INDEX "PurchasedLicense_expiresAt_idx" ON "shared_schema"."PurchasedLicense"("expiresAt");

-- CreateIndex
CREATE INDEX "PurchasedLicense_isActive_idx" ON "shared_schema"."PurchasedLicense"("isActive");

-- CreateIndex
CREATE INDEX "LocationLicense_locationId_idx" ON "shared_schema"."LocationLicense"("locationId");

-- CreateIndex
CREATE INDEX "LocationLicense_purchasedLicenseId_idx" ON "shared_schema"."LocationLicense"("purchasedLicenseId");

-- CreateIndex
CREATE UNIQUE INDEX "LocationLicense_locationId_purchasedLicenseId_key" ON "shared_schema"."LocationLicense"("locationId", "purchasedLicenseId");

-- CreateIndex
CREATE UNIQUE INDEX "PasswordReset_token_key" ON "shared_schema"."PasswordReset"("token");

-- CreateIndex
CREATE UNIQUE INDEX "Session_sessionToken_key" ON "shared_schema"."Session"("sessionToken");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "shared_schema"."Session"("userId");

-- CreateIndex
CREATE INDEX "Subscription_customerId_idx" ON "shared_schema"."Subscription"("customerId");

-- CreateIndex
CREATE UNIQUE INDEX "Team_slug_key" ON "shared_schema"."Team"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Team_domain_key" ON "shared_schema"."Team"("domain");

-- CreateIndex
CREATE INDEX "Team_billingId_idx" ON "shared_schema"."Team"("billingId");

-- CreateIndex
CREATE INDEX "Team_tenantTypeId_idx" ON "shared_schema"."Team"("tenantTypeId");

-- CreateIndex
CREATE INDEX "TeamMember_userId_idx" ON "shared_schema"."TeamMember"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "TeamMember_teamId_userId_key" ON "shared_schema"."TeamMember"("teamId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "shared_schema"."User"("email");

-- CreateIndex
CREATE INDEX "UserLicense_purchasedLicenseId_idx" ON "shared_schema"."UserLicense"("purchasedLicenseId");

-- CreateIndex
CREATE INDEX "UserLicense_userId_idx" ON "shared_schema"."UserLicense"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "UserLicense_userId_purchasedLicenseId_key" ON "shared_schema"."UserLicense"("userId", "purchasedLicenseId");

-- CreateIndex
CREATE INDEX "UserLocation_locationId_idx" ON "shared_schema"."UserLocation"("locationId");

-- CreateIndex
CREATE INDEX "UserLocation_userId_idx" ON "shared_schema"."UserLocation"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "UserLocation_userId_locationId_key" ON "shared_schema"."UserLocation"("userId", "locationId");

-- CreateIndex
CREATE UNIQUE INDEX "VerificationToken_token_key" ON "shared_schema"."VerificationToken"("token");

-- CreateIndex
CREATE UNIQUE INDEX "VerificationToken_identifier_token_key" ON "shared_schema"."VerificationToken"("identifier", "token");

-- CreateIndex
CREATE INDEX "_jackson_store_namespace" ON "shared_schema"."jackson_store"("namespace");

-- CreateIndex
CREATE INDEX "_jackson_index_key" ON "shared_schema"."jackson_index"("key");

-- CreateIndex
CREATE INDEX "_jackson_index_key_store" ON "shared_schema"."jackson_index"("key", "storeKey");

-- CreateIndex
CREATE INDEX "_jackson_ttl_expires_at" ON "shared_schema"."jackson_ttl"("expiresAt");

-- CreateIndex
CREATE INDEX "Animal_locationId_idx" ON "farm_schema"."Animal"("locationId");

-- CreateIndex
CREATE UNIQUE INDEX "Livestock_name_key" ON "farm_schema"."Livestock"("name");

-- CreateIndex
CREATE INDEX "TeamLivestockItem_teamId_idx" ON "farm_schema"."TeamLivestockItem"("teamId");

-- CreateIndex
CREATE INDEX "TeamLivestockItem_livestockId_idx" ON "farm_schema"."TeamLivestockItem"("livestockId");

-- CreateIndex
CREATE UNIQUE INDEX "TeamLivestockItem_teamId_livestockId_key" ON "farm_schema"."TeamLivestockItem"("teamId", "livestockId");

-- CreateIndex
CREATE INDEX "TeamRole_teamId_idx" ON "shared_schema"."TeamRole"("teamId");

-- CreateIndex
CREATE INDEX "RolePermission_teamRoleId_idx" ON "shared_schema"."RolePermission"("teamRoleId");

-- CreateIndex
CREATE UNIQUE INDEX "Theme_teamId_key" ON "shared_schema"."Theme"("teamId");

-- CreateIndex
CREATE UNIQUE INDEX "TenantType_name_key" ON "shared_schema"."TenantType"("name");

-- CreateIndex
CREATE INDEX "Notification_teamId_idx" ON "shared_schema"."Notification"("teamId");

-- CreateIndex
CREATE INDEX "Notification_createdAt_idx" ON "shared_schema"."Notification"("createdAt");

-- CreateIndex
CREATE INDEX "Notification_status_idx" ON "shared_schema"."Notification"("status");

-- CreateIndex
CREATE INDEX "NotificationRead_notificationId_idx" ON "shared_schema"."NotificationRead"("notificationId");

-- CreateIndex
CREATE INDEX "NotificationRead_userId_idx" ON "shared_schema"."NotificationRead"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "NotificationRead_notificationId_userId_key" ON "shared_schema"."NotificationRead"("notificationId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "LicenseType_name_key" ON "shared_schema"."LicenseType"("name");

-- CreateIndex
CREATE INDEX "Zone_locationId_idx" ON "shared_schema"."Zone"("locationId");

-- CreateIndex
CREATE UNIQUE INDEX "Zone_locationId_name_key" ON "shared_schema"."Zone"("locationId", "name");

-- CreateIndex
CREATE INDEX "Device_zoneId_idx" ON "shared_schema"."Device"("zoneId");

-- CreateIndex
CREATE INDEX "Device_status_idx" ON "shared_schema"."Device"("status");

-- CreateIndex
CREATE INDEX "Device_deviceType_idx" ON "shared_schema"."Device"("deviceType");

-- CreateIndex
CREATE UNIQUE INDEX "FilterDevice_filterId_key" ON "shared_schema"."FilterDevice"("filterId");

-- CreateIndex
CREATE UNIQUE INDEX "FilterDevice_deviceId_key" ON "shared_schema"."FilterDevice"("deviceId");

-- CreateIndex
CREATE INDEX "FilterDevice_filterId_idx" ON "shared_schema"."FilterDevice"("filterId");

-- CreateIndex
CREATE INDEX "PPECompliance_workerId_idx" ON "ppe_schema"."PPECompliance"("workerId");

-- CreateIndex
CREATE INDEX "PPECompliance_filterId_idx" ON "ppe_schema"."PPECompliance"("filterId");

-- CreateIndex
CREATE INDEX "PPECompliance_timestamp_idx" ON "ppe_schema"."PPECompliance"("timestamp");

-- CreateIndex
CREATE INDEX "PPECompliance_statusId_idx" ON "ppe_schema"."PPECompliance"("statusId");

-- CreateIndex
CREATE INDEX "TeamComplianceStatus_teamId_idx" ON "ppe_schema"."TeamComplianceStatus"("teamId");

-- CreateIndex
CREATE UNIQUE INDEX "TeamComplianceStatus_teamId_code_key" ON "ppe_schema"."TeamComplianceStatus"("teamId", "code");

-- CreateIndex
CREATE INDEX "DevicePPE_deviceId_idx" ON "ppe_schema"."DevicePPE"("deviceId");

-- CreateIndex
CREATE INDEX "DevicePPE_teamPPEItemId_idx" ON "ppe_schema"."DevicePPE"("teamPPEItemId");

-- CreateIndex
CREATE UNIQUE INDEX "DevicePPE_deviceId_teamPPEItemId_key" ON "ppe_schema"."DevicePPE"("deviceId", "teamPPEItemId");

-- CreateIndex
CREATE UNIQUE INDEX "PPEItem_name_key" ON "ppe_schema"."PPEItem"("name");

-- CreateIndex
CREATE INDEX "TeamPPEItem_teamId_idx" ON "ppe_schema"."TeamPPEItem"("teamId");

-- CreateIndex
CREATE INDEX "TeamPPEItem_ppeItemId_idx" ON "ppe_schema"."TeamPPEItem"("ppeItemId");

-- CreateIndex
CREATE UNIQUE INDEX "TeamPPEItem_teamId_ppeItemId_key" ON "ppe_schema"."TeamPPEItem"("teamId", "ppeItemId");

-- CreateIndex
CREATE INDEX "Report_teamId_idx" ON "shared_schema"."Report"("teamId");

-- CreateIndex
CREATE INDEX "Report_type_idx" ON "shared_schema"."Report"("type");

-- CreateIndex
CREATE INDEX "Report_generatedOn_idx" ON "shared_schema"."Report"("generatedOn");

-- CreateIndex
CREATE INDEX "ReportDownload_reportId_idx" ON "shared_schema"."ReportDownload"("reportId");

-- CreateIndex
CREATE INDEX "ReportDownload_userId_idx" ON "shared_schema"."ReportDownload"("userId");

-- CreateIndex
CREATE INDEX "ReportDownload_downloadedAt_idx" ON "shared_schema"."ReportDownload"("downloadedAt");

-- CreateIndex
CREATE UNIQUE INDEX "ReportParameter_reportId_key" ON "shared_schema"."ReportParameter"("reportId");

-- CreateIndex
CREATE INDEX "ReportParameter_reportId_idx" ON "shared_schema"."ReportParameter"("reportId");

-- CreateIndex
CREATE INDEX "Webhook_teamId_idx" ON "shared_schema"."Webhook"("teamId");

-- CreateIndex
CREATE INDEX "Webhook_teamMemberId_idx" ON "shared_schema"."Webhook"("teamMemberId");

-- CreateIndex
CREATE INDEX "VendorLivestock_vendorId_idx" ON "farm_schema"."VendorLivestock"("vendorId");

-- CreateIndex
CREATE INDEX "VendorLivestock_livestockId_idx" ON "farm_schema"."VendorLivestock"("livestockId");

-- CreateIndex
CREATE UNIQUE INDEX "VendorLivestock_vendorId_livestockId_key" ON "farm_schema"."VendorLivestock"("vendorId", "livestockId");

-- CreateIndex
CREATE INDEX "LocationVendor_locationId_idx" ON "farm_schema"."LocationVendor"("locationId");

-- CreateIndex
CREATE INDEX "LocationVendor_vendorId_idx" ON "farm_schema"."LocationVendor"("vendorId");

-- CreateIndex
CREATE UNIQUE INDEX "LocationVendor_locationId_vendorId_key" ON "farm_schema"."LocationVendor"("locationId", "vendorId");

-- CreateIndex
CREATE INDEX "LivestockDetection_teamId_idx" ON "ppe_schema"."LivestockDetection"("teamId");

-- CreateIndex
CREATE INDEX "LivestockDetection_vendorId_idx" ON "ppe_schema"."LivestockDetection"("vendorId");

-- CreateIndex
CREATE INDEX "LivestockDetection_filterId_idx" ON "ppe_schema"."LivestockDetection"("filterId");

-- CreateIndex
CREATE INDEX "LivestockDetection_timestamp_idx" ON "ppe_schema"."LivestockDetection"("timestamp");

-- CreateIndex
CREATE INDEX "LivestockDetection_type_idx" ON "ppe_schema"."LivestockDetection"("type");

-- CreateIndex
CREATE INDEX "LivestockDetection_status_idx" ON "ppe_schema"."LivestockDetection"("status");

-- CreateIndex
CREATE UNIQUE INDEX "AnimalHM_tagNumber_key" ON "farm_schema"."AnimalHM"("tagNumber");

-- CreateIndex
CREATE INDEX "AnimalHM_teamId_idx" ON "farm_schema"."AnimalHM"("teamId");

-- CreateIndex
CREATE INDEX "AnimalHM_herdId_idx" ON "farm_schema"."AnimalHM"("herdId");

-- CreateIndex
CREATE UNIQUE INDEX "Breed_name_key" ON "farm_schema"."Breed"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Pasture_name_key" ON "farm_schema"."Pasture"("name");

-- CreateIndex
CREATE INDEX "Pasture_teamId_idx" ON "farm_schema"."Pasture"("teamId");

-- CreateIndex
CREATE INDEX "Pasture_zoneId_idx" ON "farm_schema"."Pasture"("zoneId");

-- CreateIndex
CREATE UNIQUE INDEX "HealthRecord_animalEventId_key" ON "farm_schema"."HealthRecord"("animalEventId");

-- CreateIndex
CREATE INDEX "Medication_teamId_idx" ON "farm_schema"."Medication"("teamId");

-- CreateIndex
CREATE UNIQUE INDEX "WeightRecord_animalEventId_key" ON "farm_schema"."WeightRecord"("animalEventId");

-- CreateIndex
CREATE UNIQUE INDEX "BreedingRecord_calfId_key" ON "farm_schema"."BreedingRecord"("calfId");

-- CreateIndex
CREATE UNIQUE INDEX "BreedingRecord_animalEventId_key" ON "farm_schema"."BreedingRecord"("animalEventId");

-- CreateIndex
CREATE UNIQUE INDEX "Herd_name_key" ON "farm_schema"."Herd"("name");

-- CreateIndex
CREATE INDEX "Herd_teamId_idx" ON "farm_schema"."Herd"("teamId");

-- CreateIndex
CREATE INDEX "AnimalEvent_animalId_idx" ON "farm_schema"."AnimalEvent"("animalId");

-- CreateIndex
CREATE INDEX "AnimalEvent_teamId_idx" ON "farm_schema"."AnimalEvent"("teamId");

-- CreateIndex
CREATE INDEX "AnimalEvent_eventType_idx" ON "farm_schema"."AnimalEvent"("eventType");

-- CreateIndex
CREATE INDEX "AnimalEvent_eventDate_idx" ON "farm_schema"."AnimalEvent"("eventDate");

-- CreateIndex
CREATE INDEX "AnimalEvent_pastureId_idx" ON "farm_schema"."AnimalEvent"("pastureId");

-- CreateIndex
CREATE INDEX "AnimalEvent_recordType_recordId_idx" ON "farm_schema"."AnimalEvent"("recordType", "recordId");

-- CreateIndex
CREATE INDEX "BatchEvent_teamId_idx" ON "farm_schema"."BatchEvent"("teamId");

-- CreateIndex
CREATE INDEX "BatchEvent_eventType_idx" ON "farm_schema"."BatchEvent"("eventType");

-- CreateIndex
CREATE INDEX "BatchEvent_eventDate_idx" ON "farm_schema"."BatchEvent"("eventDate");

-- CreateIndex
CREATE INDEX "BatchEvent_pastureId_idx" ON "farm_schema"."BatchEvent"("pastureId");

-- CreateIndex
CREATE INDEX "BalanceSheetEntry_teamId_idx" ON "farm_schema"."BalanceSheetEntry"("teamId");

-- CreateIndex
CREATE INDEX "AssetValuation_teamId_idx" ON "farm_schema"."AssetValuation"("teamId");

-- CreateIndex
CREATE INDEX "_NotificationToUser_B_index" ON "shared_schema"."_NotificationToUser"("B");

-- AddForeignKey
ALTER TABLE "shared_schema"."Account" ADD CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "shared_schema"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."ApiKey" ADD CONSTRAINT "ApiKey_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "shared_schema"."Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."Invitation" ADD CONSTRAINT "Invitation_invitedBy_fkey" FOREIGN KEY ("invitedBy") REFERENCES "shared_schema"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."Invitation" ADD CONSTRAINT "Invitation_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "shared_schema"."Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."License" ADD CONSTRAINT "License_licenseTypeId_fkey" FOREIGN KEY ("licenseTypeId") REFERENCES "shared_schema"."LicenseType"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."License" ADD CONSTRAINT "License_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "shared_schema"."Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."PurchasedLicense" ADD CONSTRAINT "PurchasedLicense_licenseId_fkey" FOREIGN KEY ("licenseId") REFERENCES "shared_schema"."License"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."PurchasedLicense" ADD CONSTRAINT "PurchasedLicense_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "shared_schema"."Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."LocationLicense" ADD CONSTRAINT "LocationLicense_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "shared_schema"."Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."LocationLicense" ADD CONSTRAINT "LocationLicense_purchasedLicenseId_fkey" FOREIGN KEY ("purchasedLicenseId") REFERENCES "shared_schema"."PurchasedLicense"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."Location" ADD CONSTRAINT "Location_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "shared_schema"."Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."Price" ADD CONSTRAINT "Price_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "shared_schema"."Service"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "shared_schema"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."Team" ADD CONSTRAINT "Team_tenantTypeId_fkey" FOREIGN KEY ("tenantTypeId") REFERENCES "shared_schema"."TenantType"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."TeamMember" ADD CONSTRAINT "TeamMember_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "shared_schema"."Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."TeamMember" ADD CONSTRAINT "TeamMember_teamRoleId_fkey" FOREIGN KEY ("teamRoleId") REFERENCES "shared_schema"."TeamRole"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."TeamMember" ADD CONSTRAINT "TeamMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "shared_schema"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."UserLicense" ADD CONSTRAINT "UserLicense_purchasedLicenseId_fkey" FOREIGN KEY ("purchasedLicenseId") REFERENCES "shared_schema"."PurchasedLicense"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."UserLicense" ADD CONSTRAINT "UserLicense_userId_fkey" FOREIGN KEY ("userId") REFERENCES "shared_schema"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."UserLocation" ADD CONSTRAINT "UserLocation_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "shared_schema"."Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."UserLocation" ADD CONSTRAINT "UserLocation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "shared_schema"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."jackson_index" ADD CONSTRAINT "FK_937b040fb2592b4671cbde09e83" FOREIGN KEY ("storeKey") REFERENCES "shared_schema"."jackson_store"("key") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "farm_schema"."Animal" ADD CONSTRAINT "Animal_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "shared_schema"."Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."TeamLivestockItem" ADD CONSTRAINT "TeamLivestockItem_livestockId_fkey" FOREIGN KEY ("livestockId") REFERENCES "farm_schema"."Livestock"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."TeamLivestockItem" ADD CONSTRAINT "TeamLivestockItem_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "shared_schema"."Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."TeamRole" ADD CONSTRAINT "TeamRole_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "shared_schema"."Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."RolePermission" ADD CONSTRAINT "RolePermission_teamRoleId_fkey" FOREIGN KEY ("teamRoleId") REFERENCES "shared_schema"."TeamRole"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."Theme" ADD CONSTRAINT "Theme_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "shared_schema"."Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."Notification" ADD CONSTRAINT "Notification_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "shared_schema"."Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."NotificationRead" ADD CONSTRAINT "NotificationRead_notificationId_fkey" FOREIGN KEY ("notificationId") REFERENCES "shared_schema"."Notification"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."NotificationRead" ADD CONSTRAINT "NotificationRead_userId_fkey" FOREIGN KEY ("userId") REFERENCES "shared_schema"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."Zone" ADD CONSTRAINT "Zone_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "shared_schema"."Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."Device" ADD CONSTRAINT "Device_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "shared_schema"."Zone"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."FilterDevice" ADD CONSTRAINT "FilterDevice_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "shared_schema"."Device"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ppe_schema"."PPECompliance" ADD CONSTRAINT "PPECompliance_filterId_fkey" FOREIGN KEY ("filterId") REFERENCES "shared_schema"."FilterDevice"("filterId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ppe_schema"."PPECompliance" ADD CONSTRAINT "PPECompliance_statusId_fkey" FOREIGN KEY ("statusId") REFERENCES "ppe_schema"."TeamComplianceStatus"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ppe_schema"."TeamComplianceStatus" ADD CONSTRAINT "TeamComplianceStatus_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "shared_schema"."Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ppe_schema"."DevicePPE" ADD CONSTRAINT "DevicePPE_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "shared_schema"."Device"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ppe_schema"."DevicePPE" ADD CONSTRAINT "DevicePPE_teamPPEItemId_fkey" FOREIGN KEY ("teamPPEItemId") REFERENCES "ppe_schema"."TeamPPEItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ppe_schema"."TeamPPEItem" ADD CONSTRAINT "TeamPPEItem_ppeItemId_fkey" FOREIGN KEY ("ppeItemId") REFERENCES "ppe_schema"."PPEItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ppe_schema"."TeamPPEItem" ADD CONSTRAINT "TeamPPEItem_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "shared_schema"."Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."Report" ADD CONSTRAINT "Report_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "shared_schema"."Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."ReportDownload" ADD CONSTRAINT "ReportDownload_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "shared_schema"."Report"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."ReportDownload" ADD CONSTRAINT "ReportDownload_userId_fkey" FOREIGN KEY ("userId") REFERENCES "shared_schema"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."ReportParameter" ADD CONSTRAINT "ReportParameter_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "shared_schema"."Report"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."Webhook" ADD CONSTRAINT "Webhook_teamMemberId_fkey" FOREIGN KEY ("teamMemberId") REFERENCES "shared_schema"."TeamMember"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."Webhook" ADD CONSTRAINT "Webhook_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "shared_schema"."Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."VendorLivestock" ADD CONSTRAINT "VendorLivestock_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "farm_schema"."Vendor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."VendorLivestock" ADD CONSTRAINT "VendorLivestock_livestockId_fkey" FOREIGN KEY ("livestockId") REFERENCES "farm_schema"."Livestock"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."LocationVendor" ADD CONSTRAINT "LocationVendor_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "shared_schema"."Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."LocationVendor" ADD CONSTRAINT "LocationVendor_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "farm_schema"."Vendor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ppe_schema"."LivestockDetection" ADD CONSTRAINT "LivestockDetection_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "shared_schema"."Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ppe_schema"."LivestockDetection" ADD CONSTRAINT "LivestockDetection_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "farm_schema"."Vendor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ppe_schema"."LivestockDetection" ADD CONSTRAINT "LivestockDetection_filterId_fkey" FOREIGN KEY ("filterId") REFERENCES "shared_schema"."FilterDevice"("filterId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."AnimalHM" ADD CONSTRAINT "AnimalHM_breedId_fkey" FOREIGN KEY ("breedId") REFERENCES "farm_schema"."Breed"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."AnimalHM" ADD CONSTRAINT "AnimalHM_damId_fkey" FOREIGN KEY ("damId") REFERENCES "farm_schema"."AnimalHM"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."AnimalHM" ADD CONSTRAINT "AnimalHM_sireId_fkey" FOREIGN KEY ("sireId") REFERENCES "farm_schema"."AnimalHM"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."AnimalHM" ADD CONSTRAINT "AnimalHM_currentPastureId_fkey" FOREIGN KEY ("currentPastureId") REFERENCES "farm_schema"."Pasture"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."AnimalHM" ADD CONSTRAINT "AnimalHM_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "shared_schema"."Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."AnimalHM" ADD CONSTRAINT "AnimalHM_herdId_fkey" FOREIGN KEY ("herdId") REFERENCES "farm_schema"."Herd"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."Pasture" ADD CONSTRAINT "Pasture_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "shared_schema"."Zone"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."Pasture" ADD CONSTRAINT "Pasture_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "shared_schema"."Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."HealthRecord" ADD CONSTRAINT "HealthRecord_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "farm_schema"."AnimalHM"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."HealthRecord" ADD CONSTRAINT "HealthRecord_medicationId_fkey" FOREIGN KEY ("medicationId") REFERENCES "farm_schema"."Medication"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."HealthRecord" ADD CONSTRAINT "HealthRecord_animalEventId_fkey" FOREIGN KEY ("animalEventId") REFERENCES "farm_schema"."AnimalEvent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."Medication" ADD CONSTRAINT "Medication_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "shared_schema"."Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."WeightRecord" ADD CONSTRAINT "WeightRecord_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "farm_schema"."AnimalHM"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."WeightRecord" ADD CONSTRAINT "WeightRecord_animalEventId_fkey" FOREIGN KEY ("animalEventId") REFERENCES "farm_schema"."AnimalEvent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."BreedingRecord" ADD CONSTRAINT "BreedingRecord_cowId_fkey" FOREIGN KEY ("cowId") REFERENCES "farm_schema"."AnimalHM"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."BreedingRecord" ADD CONSTRAINT "BreedingRecord_sireId_fkey" FOREIGN KEY ("sireId") REFERENCES "farm_schema"."AnimalHM"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."BreedingRecord" ADD CONSTRAINT "BreedingRecord_calfId_fkey" FOREIGN KEY ("calfId") REFERENCES "farm_schema"."AnimalHM"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."BreedingRecord" ADD CONSTRAINT "BreedingRecord_animalEventId_fkey" FOREIGN KEY ("animalEventId") REFERENCES "farm_schema"."AnimalEvent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."Herd" ADD CONSTRAINT "Herd_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "shared_schema"."Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."AnimalEvent" ADD CONSTRAINT "AnimalEvent_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "farm_schema"."AnimalHM"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."AnimalEvent" ADD CONSTRAINT "AnimalEvent_batchEventId_fkey" FOREIGN KEY ("batchEventId") REFERENCES "farm_schema"."BatchEvent"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."AnimalEvent" ADD CONSTRAINT "AnimalEvent_pastureId_fkey" FOREIGN KEY ("pastureId") REFERENCES "farm_schema"."Pasture"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."AnimalEvent" ADD CONSTRAINT "AnimalEvent_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "shared_schema"."Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."BatchEvent" ADD CONSTRAINT "BatchEvent_pastureId_fkey" FOREIGN KEY ("pastureId") REFERENCES "farm_schema"."Pasture"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."BatchEvent" ADD CONSTRAINT "BatchEvent_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "shared_schema"."Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."BalanceSheetEntry" ADD CONSTRAINT "BalanceSheetEntry_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "shared_schema"."Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm_schema"."AssetValuation" ADD CONSTRAINT "AssetValuation_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "shared_schema"."Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."_NotificationToUser" ADD CONSTRAINT "_NotificationToUser_A_fkey" FOREIGN KEY ("A") REFERENCES "shared_schema"."Notification"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shared_schema"."_NotificationToUser" ADD CONSTRAINT "_NotificationToUser_B_fkey" FOREIGN KEY ("B") REFERENCES "shared_schema"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
