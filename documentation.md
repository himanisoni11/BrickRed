# SaaS Application Documentation

## About This Documentation

### Purpose
This documentation serves as a centralized knowledge base for understanding the SaaS application's architecture, component purposes, data structures, and implementation patterns. It provides developers with essential definitions and usage guidelines for:

- **Component Definitions**: Purpose and functionality of reusable components
- **Data Structure Definitions**: Centralized interfaces and their intended usage
- **Business Logic Patterns**: Tenant-specific features and access control definitions
- **UI/UX Pattern Definitions**: Consistent design patterns and user experience guidelines
- **Implementation Standards**: Coding conventions and architectural principles

### Documentation Guidelines

#### When to Update This Documentation
**🚨 IMPORTANT:** This documentation must be updated whenever:

1. **New Centralized Interfaces**: Any new shared data structures or type definitions are created
2. **Component Pattern Changes**: New reusable component patterns are established
3. **Tenant Feature Additions**: New tenant-specific functionality is added
4. **Access Control Changes**: Authentication or authorization patterns are modified
5. **API Pattern Changes**: New API endpoint patterns or data structures are introduced
6. **UI/UX Standard Updates**: New design patterns or user interaction flows are implemented

#### Documentation Structure Standards

Each documented component or feature should include:
- **Purpose Definition**: What the component/feature does and why it exists
- **Key Capabilities**: Main functionalities and features
- **Usage Guidelines**: When and how to use the component/feature
- **Integration Points**: How it connects with other parts of the system
- **Behavioral Patterns**: Expected behaviors and interactions

#### Documentation Maintenance Principles

1. **Centralized Definition Authority**: All shared interfaces must have a single source of truth definition
2. **Usage Pattern Clarity**: Always specify the intended usage pattern to prevent inconsistencies
3. **Tenant Awareness Documentation**: Document any tenant-specific behavior or conditional functionality
4. **Type Safety Guidelines**: Include interface definitions and usage expectations
5. **Migration Path Documentation**: Clearly document deprecated patterns and provide transition guidance

---

## Table of Contents

### Page 1: Project Overview
- **Purpose:** High-level project description, feature definitions, and technology stack overview

### Page 2: Architecture & Design Definitions
- **Purpose:** System architecture patterns, design principles, and data flow definitions

### Page 3: Authentication System Definitions
- **Purpose:** Authentication function purposes, middleware definitions, and security implementation patterns

### Page 4: User Management Definitions
- **Purpose:** User-related function purposes, model definitions, and operation patterns

### Page 5: Database Layer Definitions
- **Purpose:** Database function purposes, schema definitions, and data access pattern guidelines

### Page 6: API Endpoint Definitions
- **Purpose:** REST API endpoint purposes, request/response structure definitions

### Page 7: Frontend Component Definitions
- **Purpose:** React component purposes, prop definitions, and usage patterns

### Page 8: Utilities & Helper Definitions
- **Purpose:** Utility function purposes, helper definitions, and common library usage patterns

### Page 9: Configuration & Environment Definitions
- **Purpose:** Configuration structure definitions, environment variable purposes, and setup guidelines

### Page 10: Testing & Quality Assurance Definitions
- **Purpose:** Test function purposes, testing utility definitions, and QA process guidelines

---

## Page 1: Project Overview

### SaaS Multi-Tenant Platform
**Architecture Type:** Multi-tenant SaaS platform with tenant-specific feature access control
**Primary Domain:** Compliance monitoring and safety management systems

**Core Tenant Types:**
- **PPE (Personal Protective Equipment)**: Safety compliance monitoring for workplace environments
- **VisualInspection**: Inventory and point-of-sale management systems
- **Farm**: Livestock monitoring and agricultural management
- **DEFAULT**: Basic functionality fallback for unconfigured tenants

### Technology Stack Overview

#### Frontend Technologies
- **React 18**: Component-based UI development with hooks and functional components
- **Next.js**: Full-stack React framework with SSR, API routes, and file-based routing
- **TypeScript**: Static type checking for enhanced development experience
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **Heroicons**: SVG icon library integrated with Tailwind CSS
- **React Icons**: Additional icon library for extended icon coverage

#### Backend Technologies
- **Prisma ORM**: Database abstraction layer with type-safe database access
- **SWR**: Data fetching library with caching, revalidation, and real-time updates
- **Next.js API Routes**: Server-side API endpoints with middleware support

#### State Management & Data Flow
- **SWR for Server State**: Real-time data synchronization with automatic revalidation
- **React useState/useEffect**: Local component state management
- **Custom Hooks**: Centralized business logic and API interaction patterns

#### Development Tools
- **ESLint**: Code linting and formatting standards
- **Prettier**: Automated code formatting
- **next-i18next**: Internationalization support with namespace organization

---

## Page 2: Architecture & Design Definitions

### Multi-Tenant Architecture Pattern

#### Tenant-Based Feature Access System
**Source Location:** `/utils/tenantAccess.ts`
**Purpose:** Centralized tenant type management and feature access control across the application

**Definition:** A comprehensive system that manages different tenant types (PPE, VisualInspection, Farm, DEFAULT) and controls feature access based on tenant capabilities. This system ensures that teams only access features relevant to their business model.

**Key Tenant Types:**
- **PPE**: Safety compliance monitoring with features like dashboard, live-monitoring, analytics, reports, configure-ppe, alerts, devices
- **VisualInspection**: Inventory and POS management with inventory, pos, customers, dashboard, devices
- **Farm**: Livestock management with dashboard, records, alerts, live-monitoring, configure-livestock, vendors, devices
- **DEFAULT**: Basic functionality with dashboard and devices only

**Access Control Patterns:**
```typescript
// Feature access checking pattern
const { hasAccess, tenantType, features } = useTenantAccess('alerts');

// Route protection pattern
export default withTenantAccess(ComponentName, 'requiredFeature');

// Server-side protection pattern
export async function getServerSideProps(context) {
  return await checkTenantAccessServerSide(context, 'requiredFeature', prisma);
}
```

**Dynamic Feature Management:**
- **Vendor Settings Integration**: Farm tenants can disable vendor features dynamically
- **Herd Management Integration**: Additional livestock management controls
- **Real-Time Access Updates**: Feature access updates without requiring restarts

#### Centralized Data Structure Definitions

#### Alert System Interface Definition
**Source Location:** `/hooks/useAlerts.ts`
**Purpose:** Standardized data structure for alert management across all tenant types

**Core Alert Interface:**
```typescript
interface Alert {
  id: string;
  workerId: string;
  timestamp: Date;
  zone: string;
  location: string;
  violations: string[];
  severity: 'NOT_SET' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status?: ComplianceStatusInfo;
  comments?: AlertComment[];
  imageUrl?: string;
}

interface ComplianceStatusInfo {
  id: string;
  name: string;
  code: string;
  description?: string;
  color?: string;
  icon?: string;
  order?: number;
  isDefault?: boolean;
}
```

**Integration Patterns:**
- **Real-Time Updates**: 30-second refresh intervals with SWR caching
- **Pagination Support**: Built-in limit/offset pagination
- **Filter Integration**: Comprehensive filtering by date, zone, status, severity
- **Multi-Tenant Support**: Adapts violation types based on tenant configuration

#### Zone Interface Definition
**Source Location:** Multiple locations (centralization needed)
**Purpose:** Standardized data structure for representing zones across all team tenant types

**Definition:** A zone represents a logical area within a location where devices can be deployed and monitoring can occur. Zones serve as organizational units that help teams manage their physical spaces effectively.

**Current Implementation Status:**
```typescript
interface Zone {
  id: string;
  name: string;
  locationId?: string;
  locationName?: string;
}

interface Location {
  id: string;
  name: string;
  zones: { id: string; name: string }[];
}
```

**Centralization Need:** This interface should be moved to `/types/common.ts` for consistency

---

## Page 3: Authentication System Definitions

### Session Management Pattern
**Source Location:** `/lib/session.ts`
**Purpose:** Centralized user session handling with role-based access control

**Session Integration Points:**
- **API Authentication**: All API endpoints use `getSession(req, res)` for user validation
- **Team Access Control**: `throwIfNoTeamAccess(req, res)` validates team membership
- **User Attribution**: Session data used for audit trails and comments

### Team Access Control
**Source Location:** `models/team`
**Purpose:** Validates user access to specific teams and operations

**Access Patterns:**
- **Membership Validation**: Checks if user belongs to team
- **Permission Checking**: Validates operation permissions within team context
- **Role-Based Access**: Different access levels based on team role

---

## Page 4: User Management Definitions

### User Context Integration
**Purpose:** User information integration across the application

**User Data Flow:**
- **Session Data**: User identification and basic profile information
- **Team Association**: User's membership and roles within teams
- **Activity Tracking**: User actions logged for audit purposes

**Integration Points:**
- **Alert Comments**: User attribution in alert status changes
- **Status Updates**: User identification in compliance status modifications
- **Access Logging**: User activity tracking for security and compliance

---

## Page 5: Database Layer Definitions

### Prisma Schema Structure

#### Core Entity Relationships
**Primary Entities:**
- **Team**: Central organizational unit with tenant type association
- **User**: Individual users with team memberships
- **Location**: Physical facilities belonging to teams
- **Zone**: Logical areas within locations
- **Device**: Hardware units deployed in zones
- **PPECompliance**: Compliance records with violation data

#### PPE Compliance Data Structure
**Source Table:** `PPECompliance`
**Purpose:** Stores individual compliance check results with violation details

**Key Fields:**
- **id**: Unique identifier for compliance record
- **workerId**: Identifier for the worker being monitored
- **timestamp**: When the compliance check occurred
- **filterId**: Links to device/location through filterDevice relationship
- **compliances**: JSON field containing PPE item compliance status
- **severity**: Enumerated severity level (NOT_SET, LOW, MEDIUM, HIGH, CRITICAL)
- **statusId**: Optional link to team compliance status
- **comments**: JSON array of status change comments

#### Team Configuration Structure
**Team-PPE Relationship:**
```typescript
Team -> teamPPEItem (active: boolean) -> ppeItem (name: string)
```

**Team-Status Relationship:**
```typescript
Team -> complianceStatuses -> TeamComplianceStatus (name, code, color, order, isDefault)
```

**Team-Location Relationship:**
```typescript
Team -> locations -> Location -> Zone -> devices -> filterDevice (filterId)
```

### Data Access Patterns

#### Violation Detection Algorithm
**Implementation:** Case-insensitive field matching with multiple naming convention support
**Purpose:** Robust detection of PPE violations across different data formats

```typescript
function hasViolation(compliancesLower: Record<string, string>, field: string): boolean {
  const variations = [
    field.toLowerCase(),
    field.charAt(0).toLowerCase() + field.slice(1), // camelCase
    field.charAt(0).toUpperCase() + field.slice(1), // PascalCase
    field, // Original case
  ];
  
  return variations.some(variation => 
    compliancesLower[variation.toLowerCase()] === 'No'
  );
}
```

#### Active PPE Filtering
**Purpose:** Only process PPE items that are configured as active for the team
**Implementation:** Filter compliance fields based on team's active PPE configuration

```typescript
const activeComplianceFields = new Set<string>();
team.teamPPEItem.forEach((item) => {
  const complianceField = PPE_COMPLIANCE_MAP[item.ppeItem.name];
  if (complianceField) {
    activeComplianceFields.add(complianceField);
  }
});
```

---

## Page 6: API Endpoint Definitions

### Alert Management API Pattern

#### Alert Retrieval Endpoints
**Source Locations:** 
- `/pages/api/teams/[slug]/alerts/index.ts` - Recent alerts with statistics
- `/pages/api/teams/[slug]/alerts/all-alerts.ts` - Comprehensive alerts with filtering
- `/pages/api/teams/[slug]/alerts/[id]/index.ts` - Individual alert details

**Purpose:** Comprehensive alert management system supporting real-time monitoring, filtering, and status management

**Core API Patterns:**

**Recent Alerts Endpoint:**
```typescript
GET /api/teams/[slug]/alerts?limit=10&offset=0
Response: {
  alerts: Alert[];
  total: number;
  limit: number;
  offset: number;
  stats: ViolationStats;
}
```

**Filtered Alerts Endpoint:**
```typescript
GET /api/teams/[slug]/alerts/all-alerts?startDate=...&endDate=...&zone=...&status=...&severity=...
Response: {
  alerts: Alert[];
  total: number;
  stats: ViolationStats;
  zones: Zone[];
  statuses: ComplianceStatusInfo[];
  severities: string[];
}
```

**Key Implementation Patterns:**
- **PPE Compliance Mapping**: Uses centralized `PPE_COMPLIANCE_MAP` for field mapping
- **Case-Insensitive Matching**: Robust violation detection across different data formats
- **Active PPE Filtering**: Only processes PPE items configured for the team
- **Real-Time Data**: One-hour rolling window for recent alerts endpoint
- **Status Management**: Integrates with team-specific compliance statuses

#### Alert Status Management Endpoints
**Source Locations:**
- `/pages/api/teams/[slug]/alerts/[id]/update-status.ts` - Status and severity updates
- `/pages/api/teams/[slug]/alerts/[id]/resolve.ts` - Alert resolution

**Status Update Pattern:**
```typescript
POST /api/teams/[slug]/alerts/[id]/update-status
Body: {
  statusId: string;
  comment: string;
  severity?: string;
}
```

**Key Features:**
- **Comment History**: Maintains audit trail of status changes
- **User Attribution**: Tracks who made status changes
- **Severity Updates**: Optional severity modification during status changes
- **Validation**: Ensures status belongs to the team and user has access

### PPE Compliance Data Flow

#### Violation Detection Algorithm Implementation
**Purpose:** Consistent violation detection across different data formats and team configurations

**Two-Step Processing:**
1. **Status Count Calculation**: Process all records to calculate accurate status counts
2. **Filtered Results**: Apply status filter for pagination while maintaining count accuracy

**Algorithm Pattern:**
```typescript
// Step 1: Get all compliance records with basic filters
const allComplianceRecords = await prisma.pPECompliance.findMany({
  where: {
    filterId: { in: zoneFilterIds },
    timestamp: dateFilter,
    ...(severity ? { severity } : {})
  }
});

// Step 2: Process records to identify violations and count by status
const statusCounts: Record<string, number> = {};
let validRecordsWithViolations: string[] = [];

for (const record of allComplianceRecords) {
  const hasViolations = Array.from(activeComplianceFields).some(field => 
    hasViolation(compliancesLower, field)
  );
  
  if (hasViolations && hasValidFilter) {
    validRecordsWithViolations.push(record.id);
    // Count by status
    statusCounts[recordStatusId] = (statusCounts[recordStatusId] || 0) + 1;
  }
}

// Step 3: Apply status filter for final results
if (status) {
  finalValidRecords = allComplianceRecords.filter(record => {
    return validRecordsWithViolations.includes(record.id) && 
           matchesStatusFilter(record, status);
  });
}
```

#### Centralized PPE Mapping Integration
**Source Location:** `/constants/ppe.ts`
**Purpose:** Consistent PPE item mapping across all API endpoints

**Database-to-Display Mapping:**
```typescript
export const PPE_COMPLIANCE_MAP: Record<string, string> = {
  'Safety Vest': 'VestCompliance',
  'Safety Gloves': 'GlovesCompliance',
  'Hard Hat': 'HardHatCompliance',
  'Ear Protection': 'EarProtectionCompliance',
  'Safety Glasses': 'SafetyGlassesCompliance',
  'Safety Boots': 'Steel-toeBootsCompliance',
  'Face Shield': 'RespiratoryMaskCompliance',
};
```

#### Filter and Location Integration
**Purpose:** Connects alerts to physical locations and zones through device filters

**Integration Pattern:**
```typescript
// Build filter-to-location mapping
const filterInfo: Record<string, {
  zoneId: string;
  zoneName: string;
  locationName: string;
  locationId: string;
}> = {};

// Map devices to zones and locations
for (const location of team.locations) {
  for (const zone of location.Zone) {
    for (const device of zone.devices) {
      if (device.filterDevice) {
        filterInfo[device.filterDevice.filterId] = {
          zoneId: zone.id,
          zoneName: zone.name,
          locationName: location.name,
          locationId: location.id,
        };
      }
    }
  }
}
```

---

## Page 7: Frontend Component Definitions

### Alert Management Components

#### AlertsComponent Definition
**Source Location:** `/components/alerts/index.tsx`
**Purpose:** Main alert management interface with comprehensive filtering, status management, and pagination

**Definition:** A sophisticated alert management dashboard that provides filtering, status-based organization, and bulk operations for compliance violations.

**Key Capabilities:**
- **Multi-Level Filtering**: Date range, location, zone, status, and severity filtering
- **Status-Based Tabs**: Dynamic tabs based on team's configured compliance statuses
- **Real-Time Updates**: Auto-refresh with SWR for live alert monitoring
- **Tenant-Aware Display**: Adapts terminology and features based on tenant type
- **Default Status Integration**: Automatic setup for teams without configured statuses
- **Filter Persistence**: LocalStorage-based filter persistence with 24-hour expiration

**State Management Pattern:**
```typescript
// Filter state with persistence
const [startDate, setStartDate] = useState<Date | null>(null);
const [endDate, setEndDate] = useState<Date | null>(null);
const [selectedLocation, setSelectedLocation] = useState<string>('');
const [selectedZone, setSelectedZone] = useState<string>('');
const [activeTab, setActiveTab] = useState<string>('all');

// Persistence pattern
useEffect(() => {
  const persistedFilters = localStorage.getItem(`alerts-filters-${teamSlug}`);
  if (persistedFilters) {
    const filters = JSON.parse(persistedFilters);
    const now = Date.now();
    const filterAge = now - (filters.timestamp || 0);
    const maxAge = 24 * 60 * 60 * 1000; // 24 hours
    
    if (filterAge < maxAge) {
      // Restore filters
    } else {
      localStorage.removeItem(`alerts-filters-${teamSlug}`);
    }
  }
}, [teamSlug]);
```

**Integration Dependencies:**
- **useAllAlerts Hook**: Comprehensive alert fetching with filtering
- **useTeamStatus Hook**: Team compliance status management
- **useResolveAlert Hook**: Alert resolution functionality
- **Tenant Access Control**: Feature access based on tenant type

#### AlertsFilters Component Definition
**Source Location:** `/components/alerts/AlertsFilters.tsx`
**Purpose:** Icon-based filtering interface with dropdown panels

**Definition:** A minimalist filter interface using icons that reveal comprehensive filtering options through dropdowns.

**Filter Types:**
- **Calendar Filter (Blue)**: Date range selection with forced range mode
- **Location Filter (Green)**: Hierarchical facility and zone selection
- **Severity Filter (Orange)**: Violation severity classification
- **Reset Filter**: Clear all active filters

**Visual Design Pattern:**
- **Icon-Only Interface**: No background colors or borders on filter icons
- **Color-Coded States**: Icons change color when filters are active
- **Dropdown Positioning**: Right-aligned dropdowns to prevent screen overflow
- **Clean Visual Hierarchy**: Minimal design that doesn't compete with content

#### AlertsStatusTabs Component Definition
**Source Location:** `/components/alerts/AlertsStatusTabs.tsx`
**Purpose:** Dynamic status-based navigation with real-time count display

**Definition:** A tab navigation system that displays team-configured compliance statuses with real-time violation counts, featuring a clean white background design.

**Key Features:**
- **Dynamic Tab Generation**: Creates tabs based on team's compliance statuses
- **Real-Time Counts**: Displays current violation counts per status
- **Color Coordination**: Uses status-specific colors for visual consistency
- **All Alerts Tab**: Special tab showing total violations across all statuses
- **Reduced Height**: Compact design with py-3 padding for minimal visual footprint
- **Clean Background**: White background without borders or shadows

#### AlertsActiveFilters Component Definition
**Source Location:** `/components/alerts/AlertsActiveFilters.tsx`
**Purpose:** Minimal badge display of active filters below status tabs

**Definition:** A compact display showing active filters as small gray badges with removal controls, positioned below status tabs for optimal workflow.

**Badge Design:**
- **Minimal Styling**: Small gray badges with minimal visual weight
- **Combined Date Display**: Single badge for date ranges
- **Individual Removal**: X button on each badge for precise control
- **Clear All Option**: Text link to remove all filters at once
- **Compact Layout**: Efficient use of horizontal space

### Calendar Component Enhancement

#### Advanced Calendar Component Definition
**Source Location:** `/components/shared/calendar.tsx`
**Purpose:** Unified date and date range selector with flexible display modes

**Enhanced Definition:** A comprehensive calendar component supporting both single date and date range selection with flexible button display and positioning options.

**Advanced Capabilities:**
- **Dual Display Modes**: Button mode (default) and direct calendar mode
- **Range Selection Enforcement**: `enableRangeSelection` forces range-only mode
- **Flexible Positioning**: `dropdownPosition` controls dropdown alignment
- **Button Control**: `showButton` prop toggles between button and direct calendar
- **Smart Date Display**: Shows today's date instead of placeholder text

**Behavioral Standards:**
```typescript
interface CalendarProps {
  selectedDate?: Date;
  selectedDateRange?: DateRange;
  onDateChange?: (date: Date) => void;
  onDateRangeChange?: (dateRange: DateRange) => void;
  formatDateForDisplay: (date: Date | DateRange) => string;
  backgroundColor?: string;
  textColor?: string;
  enableRangeSelection?: boolean; // Forces range mode
  showButton?: boolean; // Controls button display
  dropdownPosition?: 'left' | 'right'; // Dropdown positioning
}
```

**Usage Patterns:**
- **Dashboard Header**: `<Calendar dropdownPosition="right" />` for right-edge positioning
- **AlertsFilters**: `<Calendar showButton={false} enableRangeSelection={true} />` for direct calendar
- **General Forms**: Default props for standard date selection

### Team Status Management Components

#### useTeamStatus Hook Definition
**Source Location:** `/hooks/useTeamStatus.ts`
**Purpose:** Comprehensive team compliance status management with CRUD operations and modal control

**Definition:** A specialized hook that manages team compliance statuses including creation, updates, deletion, and UI state management for status-related modals.

**Core Operations:**
- **CRUD Operations**: Create, read, update, delete compliance statuses
- **Default Status Creation**: Batch creation of standard compliance statuses
- **Modal State Management**: Controls for create, edit, and delete modals
- **Error Handling**: Comprehensive error handling with user feedback

**Modal Management Pattern:**
```typescript
const {
  statuses,
  selectedStatus,
  isModalOpen,
  isDeleteModalOpen,
  isEditing,
  openCreateModal,
  openEditModal,
  openDeleteModal,
  closeModal,
  closeDeleteModal,
} = useTeamStatus(teamSlug);
```

**Default Status Creation:**
```typescript
const defaultStatuses = [
  {
    name: 'Pending',
    code: 'PENDING',
    color: '#F59E0B',
    icon: 'clock',
    order: 0,
    isDefault: true,
  },
  {
    name: 'In Progress',
    code: 'IN_PROGRESS',
    color: '#3498DB',
    icon: 'alert-circle',
    order: 1,
    isDefault: false,
  },
  {
    name: 'Resolved',
    code: 'RESOLVED',
    color: '#22C55E',
    icon: 'check-circle',
    order: 2,
    isDefault: false,
  },
];
```

---

## Page 8: Utilities & Helper Definitions

### Tenant Access Control System

#### Comprehensive Tenant Management
**Source Location:** `/utils/tenantAccess.ts`
**Purpose:** Multi-faceted tenant access control with dynamic feature management

**Enhanced System Definition:**
- **Feature Mapping Authority**: Central definition of tenant-specific features
- **Dynamic Setting Integration**: Real-time feature enabling/disabling
- **Caching Strategy**: Performance optimization with TTL-based caching
- **HOC Protection**: Component-level access control
- **Server-Side Protection**: Route protection at the server level

**Dynamic Feature Control:**
```typescript
// Vendor settings integration for Farm tenants
if (tenantType === 'Farm' && isTeamUsingVendors === false) {
  allowedFeatures = allowedFeatures.filter(f => f !== 'vendors');
}

// Herd management integration
const { isTeamUsingHerdManagement } = useHerdManagement({ teamSlug });
```

**Access Control Patterns:**
- **useTenantAccess**: Feature-specific access checking with caching
- **useTenantType**: Tenant type validation
- **withTenantAccess**: Component protection HOC
- **TenantFeature**: Conditional rendering component
- **checkTenantAccessServerSide**: Server-side route protection

#### Settings Integration Hooks

**Vendor Settings Hook:**
```typescript
interface VendorSettingsHook {
  isTeamUsingVendors: boolean | null;
  isLoading: boolean;
  error: string | null;
  updateVendorSettings: (useVendors: boolean) => Promise<void>;
}
```

**Herd Management Hook:**
```typescript
interface HerdManagementHook {
  isTeamUsingHerdManagement: boolean | null;
  isLoading: boolean;
  error: string | null;
  updateHerdManagementSettings: (useHerdManagement: boolean) => Promise<void>;
}
```

### Alert System Hooks

#### useAlerts Hook Definition
**Source Location:** `/hooks/useAlerts.ts`
**Purpose:** Comprehensive alert data management with real-time updates and filtering

**Hook Variants:**
- **useAlerts**: Recent alerts with basic pagination
- **useAllAlerts**: Comprehensive alerts with advanced filtering
- **useResolveAlert**: Alert resolution functionality
- **useTeamComplianceStatuses**: Status configuration management

**Real-Time Configuration:**
```typescript
const swr_config = {
  refreshInterval: 30000, // 30-second refresh
  revalidateOnFocus: false,
  revalidateOnReconnect: false,
  dedupingInterval: 15000, // 15-second deduplication
}
```

**Filter Integration:**
```typescript
interface AllAlertsFilters {
  startDate?: Date;
  endDate?: Date;
  zone?: string;
  status?: string;
  severity?: string;
  limit?: number;
  offset?: number;
}
```

### PPE Constants and Mapping System

#### Centralized PPE Configuration
**Source Location:** `/constants/ppe.ts`
**Purpose:** Centralized PPE configuration including colors, icons, and database mappings

**Core Constants Implementation:**
```typescript
export const PPE_COMPLIANCE_MAP: Record<string, string> = {
  'Safety Vest': 'VestCompliance',
  'Safety Gloves': 'GlovesCompliance',
  'Hard Hat': 'HardHatCompliance',
  'Ear Protection': 'EarProtectionCompliance',
  'Safety Glasses': 'SafetyGlassesCompliance',
  'Safety Boots': 'Steel-toeBootsCompliance',
  'Face Shield': 'RespiratoryMaskCompliance',
};

export const PPE_COLORS: Record<string, {
  bg: string;
  text: string;
}> = {
  'hard hat': { bg: 'bg-yellow-100', text: 'text-yellow-600' },
  'safety vest': { bg: 'bg-blue-100', text: 'text-blue-600' },
  'safety gloves': { bg: 'bg-pink-100', text: 'text-pink-600' },
  'safety glasses': { bg: 'bg-indigo-100', text: 'text-indigo-600' },
  'safety boots': { bg: 'bg-orange-100', text: 'text-orange-600' },
  'ear protection': { bg: 'bg-purple-100', text: 'text-purple-600' },
  'face shield': { bg: 'bg-green-100', text: 'text-green-600' },
};

export const PPE_LINE_COLORS: Record<string, string> = {
  'hard hat': '#EAB308',
  'safety vest': '#2563EB',
  'safety gloves': '#EC4899',
  'safety glasses': '#3B82F6',
  'safety boots': '#F97316',
  'ear protection': '#8B5CF6',
  'face shield': '#10B981',
};

export function getPPEItemFromComplianceField(field: string): string | undefined {
  return Object.keys(PPE_COMPLIANCE_MAP).find(
    itemName => PPE_COMPLIANCE_MAP[itemName] === field
  );
}
```

**Utility Functions:**
- **getPPEItemFromComplianceField**: Reverse lookup from compliance field to PPE item
- **getComplianceFieldFromPPEItem**: Direct lookup from PPE item to compliance field
- **getAllPPEItemNames**: Get all available PPE item names
- **getAllComplianceFields**: Get all compliance field names
- **isValidPPEItemName**: Validate PPE item name
- **isValidComplianceField**: Validate compliance field name

---

## Page 9: Configuration & Environment Definitions

### Alert System Configuration

#### Status Configuration Standards
**Purpose:** Consistent compliance status setup across teams

**Default Status Configuration:**
```typescript
interface ComplianceStatusConfig {
  name: string;
  code: string;
  description?: string;
  color: string;
  icon: string;
  order: number;
  isDefault: boolean;
}

const defaultStatuses: ComplianceStatusConfig[] = [
  {
    name: 'Pending',
    code: 'PENDING',
    color: '#F59E0B', // Amber
    icon: 'clock',
    order: 0,
    isDefault: true,
  },
  {
    name: 'In Progress',
    code: 'IN_PROGRESS',
    color: '#3498DB', // Blue
    icon: 'alert-circle',
    order: 1,
    isDefault: false,
  },
  {
    name: 'Resolved',
    code: 'RESOLVED',
    color: '#22C55E', // Green
    icon: 'check-circle',
    order: 2,
    isDefault: false,
  },
];
```

#### Severity Configuration
**Purpose:** Standardized severity levels across the application

**Severity Enum and Colors:**
```typescript
enum Severity {
  NOT_SET = 'NOT_SET',
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

const SeverityColors: Record<string, string> = {
  'LOW': '#FBBF24', // amber-500
  'MEDIUM': '#F97316', // orange-500
  'HIGH': '#EF4444', // red-500
  'CRITICAL': '#8B5CF6', // purple-500
  'NOT_SET': '#6B7280', // gray-500
};
```

### Tenant Configuration Environment

#### Feature Configuration Matrix
**Purpose:** Define available features per tenant type

**Configuration Structure:**
```typescript
export const TENANT_FEATURES: TenantFeatureMap = {
  PPE: [
    'dashboard',
    'live-monitoring',
    'analytics',
    'reports',
    'configure-ppe',
    'alerts',
    'devices'
  ],
  VisualInspection: [
    'inventory',
    'pos',
    'customers',
    'dashboard',
    'devices'
  ],
  Farm: [
    'dashboard',
    'records',
    'alerts',
    'live-monitoring',
    'configure-livestock',
    'vendors', // Can be disabled dynamically
    'devices'
  ],
  DEFAULT: [
    'dashboard',
    'devices'
  ],
};
```

#### Dynamic Settings Configuration
**Purpose:** Runtime feature modification based on team settings

**Settings Integration:**
- **Vendor Settings**: Enable/disable vendor management for Farm tenants
- **Herd Management**: Additional livestock management features
- **PPE Configuration**: Team-specific PPE item activation
- **Compliance Statuses**: Custom status workflows per team

### Filter Persistence Configuration

#### LocalStorage Configuration
**Purpose:** Client-side filter persistence with expiration

**Persistence Pattern:**
```typescript
const persistFilters = (teamSlug: string, filters: FilterState) => {
  const filtersToSave = {
    ...filters,
    timestamp: Date.now(),
  };
  
  const hasFilters = Object.values(filters).some(value => 
    value !== null && value !== '' && value !== 'all'
  );
  
  if (hasFilters) {
    localStorage.setItem(`alerts-filters-${teamSlug}`, JSON.stringify(filtersToSave));
  } else {
    localStorage.removeItem(`alerts-filters-${teamSlug}`);
  }
};

const loadPersistedFilters = (teamSlug: string) => {
  const persistedFilters = localStorage.getItem(`alerts-filters-${teamSlug}`);
  if (persistedFilters) {
    const filters = JSON.parse(persistedFilters);
    const now = Date.now();
    const filterAge = now - (filters.timestamp || 0);
    const maxAge = 24 * 60 * 60 * 1000; // 24 hours
    
    if (filterAge < maxAge) {
      return filters;
    } else {
      localStorage.removeItem(`alerts-filters-${teamSlug}`);
      return null;
    }
  }
  return null;
};
```

---

## Page 10: Testing & Quality Assurance Definitions

### Alert System Testing Patterns

#### Component Testing Standards
**Purpose:** Comprehensive testing for alert management components

**Test Coverage Requirements:**
- **Filter Combinations**: Test all filter combinations and interactions
- **Status Tab Navigation**: Validate tab switching and count accuracy
- **Real-Time Updates**: Test SWR refresh and data consistency
- **Tenant Adaptation**: Verify tenant-specific behavior
- **Filter Persistence**: Test localStorage functionality across sessions

**Mock Data Patterns:**
```typescript
const mockAlert: Alert = {
  id: 'alert-1',
  workerId: 'worker-123',
  timestamp: new Date('2024-01-15T10:30:00Z'),
  zone: 'Zone A',
  location: 'Facility 1',
  violations: ['Hard Hat', 'Safety Vest'],
  severity: 'HIGH',
  status: {
    id: 'status-1',
    name: 'Pending',
    code: 'PENDING',
    color: '#F59E0B',
    icon: 'clock',
  },
  comments: [],
};

const mockComplianceStats = {
  _statusCounts: {
    'status-1': 5,
    'status-2': 3,
  },
  _totalAlerts: 8,
};
```

#### API Testing Standards
**Purpose:** Validate alert API endpoints and data integrity

**Test Scenarios:**
- **Pagination Testing**: Verify limit/offset behavior across different data sizes
- **Filter Validation**: Test all filter parameter combinations and edge cases
- **Status Updates**: Validate status change workflows and comment auditing
- **Permission Testing**: Ensure proper access control and team validation
- **Violation Detection**: Test PPE violation detection across different data formats

**API Test Patterns:**
```typescript
describe('Alert API Endpoints', () => {
  test('should return accurate status counts regardless of current filter', () => {
    // Test that status counts represent all alerts, not just filtered results
  });
  
  test('should handle case-insensitive PPE compliance field matching', () => {
    // Test violation detection across different field naming conventions
  });
  
  test('should only process active PPE items for the team', () => {
    // Test that only team-configured PPE items are considered for violations
  });
});
```

#### Integration Testing Patterns
**Purpose:** Test complete alert management workflows

**Workflow Testing:**
- **Alert Creation to Resolution**: Full lifecycle testing with status changes
- **Filter Application**: End-to-end filtering validation with persistence
- **Status Management**: Complete status change workflows with comment history
- **Real-Time Updates**: Multi-user concurrent access testing
- **Tenant Feature Access**: Verify feature availability based on tenant type

### Tenant Access Testing

#### Feature Access Testing
**Purpose:** Validate tenant-specific feature access control

**Test Categories:**
- **Static Feature Access**: Test base tenant feature availability
- **Dynamic Feature Control**: Test runtime feature enabling/disabling
- **Route Protection**: Validate HOC and server-side protection
- **Conditional Rendering**: Test TenantFeature component behavior
- **Cache Management**: Test access control cache updates and invalidation

**Access Control Test Patterns:**
```typescript
describe('Tenant Access Control', () => {
  test('should cache access results for performance', () => {
    // Test that access checks are cached with appropriate TTL
  });
  
  test('should update feature access when vendor settings change', () => {
    // Test dynamic feature control for Farm tenants
  });
  
  test('should redirect unauthorized users appropriately', () => {
    // Test HOC and server-side protection behavior
  });
});
```

#### Settings Integration Testing
**Purpose:** Test dynamic feature control based on team settings

**Integration Points:**
- **Vendor Settings**: Test Farm tenant vendor feature control
- **Herd Management**: Test additional livestock features
- **Cache Invalidation**: Test access control cache updates
- **Error Handling**: Test network failures and recovery
- **Real-Time Updates**: Test setting changes without page refresh

### Calendar Component Testing

#### Date Range Testing Standards
**Purpose:** Comprehensive testing for calendar functionality

**Test Scenarios:**
- **Mode Switching**: Single date to range mode transitions
- **Range Selection**: Two-click range selection workflow
- **Date Validation**: Invalid date and range combinations
- **Visual States**: Proper highlighting and feedback
- **Edge Cases**: Month boundaries and leap year handling
- **Display Modes**: Button vs. direct calendar mode testing
- **Positioning**: Dropdown positioning in different screen contexts

**Mock Date Patterns:**
```typescript
const mockDateRange = {
  startDate: new Date('2024-01-01'),
  endDate: new Date('2024-01-31')
};

const mockCalendarProps = {
  selectedDate: new Date('2024-01-15'),
  onDateChange: jest.fn(),
  formatDateForDisplay: (date) => format(date, 'MMM dd, yyyy'),
  enableRangeSelection: true,
  showButton: false,
  dropdownPosition: 'right',
};
```

### PPE Constants Testing

#### Mapping Validation Testing
**Purpose:** Ensure PPE mapping consistency and completeness

**Test Requirements:**
- **Bidirectional Mapping**: Test forward and reverse PPE mappings
- **Database Consistency**: Validate mapping matches actual database values
- **Color Consistency**: Test color definitions across different contexts
- **Utility Functions**: Test all utility functions with edge cases

**Mapping Test Patterns:**
```typescript
describe('PPE Constants', () => {
  test('should provide bidirectional mapping between PPE items and compliance fields', () => {
    Object.entries(PPE_COMPLIANCE_MAP).forEach(([ppeItem, complianceField]) => {
      expect(getPPEItemFromComplianceField(complianceField)).toBe(ppeItem);
    });
  });
  
  test('should handle all database PPE item names', () => {
    const dbPPEItems = ['Safety Vest', 'Safety Gloves', 'Hard Hat', /* ... */];
    dbPPEItems.forEach(item => {
      expect(PPE_COMPLIANCE_MAP[item]).toBeDefined();
    });
  });
});
```

---

## Implementation Status Summary

### ✅ Completed Implementations

1. **Alert Management System**
   - Comprehensive filtering with date range, location, zone, status, and severity
   - Real-time status-based tabs with accurate counts
   - Filter persistence with 24-hour expiration
   - Case-insensitive PPE violation detection
   - Centralized PPE mapping system

2. **Calendar Component Enhancement**
   - Flexible display modes (button vs. direct calendar)
   - Forced range selection for specific use cases
   - Dropdown positioning control
   - Smart date display without placeholder text

3. **Status Management Integration**
   - Dynamic compliance status creation and management
   - Default status setup for new teams
   - Color-coded status representation
   - Comment history and user attribution

4. **Tenant Access Control**
   - Multi-tenant feature access with dynamic settings
   - Route protection at component and server levels
   - Caching for performance optimization
   - Settings integration for runtime feature control

5. **API Endpoint Optimization**
   - Two-step filtering for accurate status counts
   - Active PPE filtering based on team configuration
   - Comprehensive violation detection algorithm
   - Real-time data synchronization

### 🔄 Areas for Enhancement

1. **Type Safety Improvements**
   - Centralize Zone and Location interfaces in `/types/common.ts`
   - Standardize AlertComment interface definition
   - Create comprehensive TypeScript definitions for all API responses

2. **Error Handling Standardization**
   - Implement error boundaries for alert management components
   - Standardize loading states across all components
   - Create consistent error message patterns

3. **Performance Optimizations**
   - Implement more sophisticated caching strategies
   - Add debouncing for filter changes
   - Optimize large dataset handling with virtual scrolling

4. **Testing Coverage Expansion**
   - Add comprehensive unit tests for all hooks
   - Implement integration tests for complete workflows
   - Add performance testing for real-time updates
   - Create accessibility testing for all components

### 📋 Documentation Maintenance Guidelines

**Critical Update Triggers:**
1. Any changes to centralized interfaces or types
2. New tenant types or feature additions
3. API endpoint modifications or new patterns
4. Component prop interface changes
5. Database schema modifications affecting alerts or statuses

**Regular Review Schedule:**
- **Monthly**: Review and update component usage patterns
- **Quarterly**: Validate all API endpoint documentation
- **Release Cycles**: Update with any new features or breaking changes

This documentation serves as the definitive guide for the alert management system and should be maintained as the single source of truth for architectural decisions and implementation patterns.
