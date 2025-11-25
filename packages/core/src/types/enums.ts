export enum Role {
  ADMIN = 'ADMIN',
  OWNER = 'OWNER',
  MEMBER = 'MEMBER',
}

export enum Resource {
  TEAM = 'TEAM',
  TEAM_MEMBER = 'TEAM_MEMBER',
  TEAM_INVITATION = 'TEAM_INVITATION',
  TEAM_SSO = 'TEAM_SSO',
  TEAM_DSYNC = 'TEAM_DSYNC',
  TEAM_AUDIT_LOG = 'TEAM_AUDIT_LOG',
  TEAM_WEBHOOK = 'TEAM_WEBHOOK',
  TEAM_PAYMENTS = 'TEAM_PAYMENTS',
  TEAM_LICENSES = 'TEAM_LICENSES',
  TEAM_API_KEY = 'TEAM_API_KEY',
  LOCATION = 'LOCATION',
  LICENSE = 'LICENSE',
  ALL = 'ALL',
}

export enum RenewalPeriod {
  MONTHLY = 'MONTHLY',
  QUARTERLY = 'QUARTERLY',
  SEMIANNUALLY = 'SEMIANNUALLY',
  ANNUALLY = 'ANNUALLY',
  BIANNUALLY = 'BIANNUALLY',
}

export enum LicenseStatus {
  ACTIVE = 'ACTIVE',
  EXPIRED = 'EXPIRED',
  SUSPENDED = 'SUSPENDED',
  PENDING = 'PENDING',
}

export enum DeviceStatus {
  ONLINE = 'ONLINE',
  OFFLINE = 'OFFLINE',
  MAINTENANCE = 'MAINTENANCE',
  ERROR = 'ERROR',
}

export enum DeviceType {
  CAMERA = 'CAMERA',
  SENSOR = 'SENSOR',
  ACCESS_CONTROL = 'ACCESS_CONTROL',
  OTHER = 'OTHER',
}

export enum ReportType {
  COMPLIANCE_SUMMARY = 'COMPLIANCE_SUMMARY',
  VIOLATION_TREND = 'VIOLATION_TREND',
  REPEAT_OFFENDERS_ANALYSIS = 'REPEAT_OFFENDERS_ANALYSIS',
  ZONE_LOCATION_ANALYSIS = 'ZONE_LOCATION_ANALYSIS',
}

export enum ReportFormat {
  PDF = 'PDF',
  EXCEL = 'EXCEL',
  CSV = 'CSV',
}

export enum EventType {
  member_created = 'member_created',
  member_removed = 'member_removed',
  invitation_created = 'invitation_created',
  inviation_removed = 'inviation_removed',
  alerts_created = 'alerts_created',
}

export enum Severity {
  NOT_SET = 'NOT_SET',
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export enum DetectionStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  MODIFIED = 'MODIFIED',
}

export enum Sex {
  Male = 'Male',
  Female = 'Female',
}

export enum AnimalStatus {
  Active = 'Active',
  Sold = 'Sold',
  Deceased = 'Deceased',
  Cull = 'Cull',
}

export enum HealthRecordType {
  Vaccination = 'Vaccination',
  Treatment = 'Treatment',
  Illness = 'Illness',
  Injury = 'Injury',
  Procedure = 'Procedure',
}

export enum BreedingType {
  Natural = 'Natural',
  AI = 'AI',
  ET = 'ET',
}

export enum CalvingEase {
  Easy = 'Easy',
  Moderate = 'Moderate',
  Difficult = 'Difficult',
  Assisted = 'Assisted',
  CSection = 'CSection',
}

export enum PregnancyStatus {
  Pregnant = 'Pregnant',
  Open = 'Open',
  Aborted = 'Aborted',
  Unknown = 'Unknown',
}

export enum AnimalClassification {
  CALF = 'CALF',
  STOCKER = 'STOCKER',
  FEEDER = 'FEEDER',
  OTHER = 'OTHER',
}

export enum AnimalEventType {
  PURCHASE = 'PURCHASE',
  SALE = 'SALE',
  BIRTH = 'BIRTH',
  BREEDING = 'BREEDING',
  INJURY = 'INJURY',
  DEATH = 'DEATH',
  WEANING = 'WEANING',
  CASTRATE = 'CASTRATE',
  BRAND = 'BRAND',
  VACCINATION = 'VACCINATION',
  TREATMENT = 'TREATMENT',
  WEIGHT = 'WEIGHT',
  MOVEMENT = 'MOVEMENT',
  TRANSFER = 'TRANSFER',
  PROCESSING = 'PROCESSING',
  PROCEDURE = 'PROCEDURE',
  PREGNANCY_CHECK = 'PREGNANCY_CHECK',
  CALVING = 'CALVING',
  ILLNESS = 'ILLNESS',
  OTHER = 'OTHER',
}

export enum AnimalEventLinkedRecordType {
  HEALTH = 'HEALTH',
  BREEDING = 'BREEDING',
  WEIGHT = 'WEIGHT',
}