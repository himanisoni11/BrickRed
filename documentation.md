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
**Source Location:** Multiple locations (needs centralization)
**Purpose:** Standardized data structure for representing zones across all team tenant types

**Definition:** A zone represents a logical area within a location where devices can be deployed and monitoring can occur. Zones serve as organizational units that help teams manage their physical spaces effectively.

**Proposed Centralized Interface:**
```typescript
interface Zone {
  id: string;
  name: string;
  locationId: string;
  locationName?: string;
  devices?: Device[];
  createdAt: Date;
  updatedAt: Date;
}

interface Location {
  id: string;
  name: string;
  zones: Zone[];
  teamId: string;
}
```

**Usage Guidelines:**
- **Import Source**: Should be centralized in `/types/common.ts`
- **Consistency Requirement**: All components should use this centralized definition
- **Extension Pattern**: Extend this interface for tenant-specific fields
- **Tenant Awareness**: Handle optional tenant-specific properties appropriately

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
- **Real-Time Data**: One-hour rolling window for recent alerts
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

#### Violation Detection Algorithm
**Implementation Location:** All alert endpoints
**Purpose:** Consistent violation detection across different data formats and team configurations

**Algorithm Pattern:**
```typescript
// Case-insensitive violation checking
function hasViolation(compliancesLower: Record<string, string>, field: string): boolean {
  const fieldLower = field.toLowerCase();
  
  // Check multiple capitalization variations
  if (compliancesLower[fieldLower] === 'No') return true;
  
  const camelCaseField = fieldLower.charAt(0).toLowerCase() + fieldLower.slice(1);
  if (compliancesLower[camelCaseField] === 'No') return true;
  
  const pascalCaseField = fieldLower.charAt(0).toUpperCase() + fieldLower.slice(1);
  if (compliancesLower[pascalCaseField] === 'No') return true;
  
  return false;
}
```

**Centralized PPE Mapping:**
```typescript
const PPE_COMPLIANCE_MAP: Record<string, string> = {
  Vest: 'VestCompliance',
  Gloves: 'GlovesCompliance',
  'Hard Hat': 'HardHatCompliance',
  'Ear Protection': 'EarProtectionCompliance',
  'Safety Glasses': 'SafetyGlassesCompliance',
  'Steel-toe Boots': 'Steel-toeBootsCompliance',
  'Respiratory Mask': 'RespiratoryMaskCompliance',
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

**State Management Pattern:**
```typescript
// Filter state management
const [startDate, setStartDate] = useState<Date | null>(null);
const [endDate, setEndDate] = useState<Date | null>(null);
const [selectedLocation, setSelectedLocation] = useState<string>('');
const [selectedZone, setSelectedZone] = useState<string>('');
const [activeTab, setActiveTab] = useState<string>('all');
```

**Integration Dependencies:**
- **useAllAlerts Hook**: Comprehensive alert fetching with filtering
- **useTeamStatus Hook**: Team compliance status management
- **useResolveAlert Hook**: Alert resolution functionality
- **Tenant Access Control**: Feature access based on tenant type

#### AlertsFilters Component Definition
**Source Location:** `/components/alerts/AlertsFilters.tsx`
**Purpose:** Comprehensive filtering interface for alert management

**Definition:** A structured filter panel that provides date range selection, location/zone filtering, and classification options for alerts.

**Filter Categories:**
- **Date Range Section**: Start and end date selection with Calendar component
- **Location Section**: Hierarchical facility and zone selection
- **Classification Section**: Status and severity filtering with tab awareness

**Dynamic Behavior:**
- **Zone Dependency**: Zone options update based on selected location
- **Status Integration**: Disables status filter when using status tabs
- **Reset Functionality**: Individual filter removal and bulk reset options

#### AlertsStatusTabs Component Definition
**Source Location:** `/components/alerts/AlertsStatusTabs.tsx`
**Purpose:** Dynamic status-based navigation with real-time count display

**Definition:** A tab navigation system that displays team-configured compliance statuses with real-time violation counts.

**Key Features:**
- **Dynamic Tab Generation**: Creates tabs based on team's compliance statuses
- **Real-Time Counts**: Displays current violation counts per status
- **Color Coordination**: Uses status-specific colors for visual consistency
- **All Alerts Tab**: Special tab showing total violations across all statuses

#### AlertsActiveFilters Component Definition
**Source Location:** `/components/alerts/AlertsActiveFilters.tsx`
**Purpose:** Visual representation of currently applied filters with removal controls

**Definition:** A compact display showing active filters as removable badges with appropriate styling and clear all functionality.

**Badge Categories:**
- **Date Badges**: Blue styling for date range filters
- **Location Badges**: Green styling for facility and zone filters
- **Status Badges**: Purple styling for status filters
- **Severity Badges**: Dynamic styling based on severity colors

### Calendar Component Enhancement

#### Advanced Calendar Component Definition
**Source Location:** `/components/shared/calendar.tsx`
**Purpose:** Unified date and date range selector with mode toggle and visual feedback

**Enhanced Definition:** A comprehensive calendar component supporting both single date and date range selection with intelligent mode switching and consistent visual feedback.

**Advanced Capabilities:**
- **Mode Toggle Switch**: Visual toggle between single date and range modes
- **Range Selection Flow**: Two-click range selection with visual feedback
- **Smart Initialization**: Always starts with single date mode and current date
- **Range Visual Indicators**: Clear start, end, and in-range date highlighting
- **Month Navigation**: Smooth month switching with proper state management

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
  enableRangeSelection?: boolean;
}
```

**Visual States:**
- **Range Start/End**: Primary color background with white text
- **In-Range Dates**: Primary color background with 20% opacity
- **Today Indicator**: Border highlight when not selected
- **Hover States**: Appropriate feedback for interactive elements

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
  // ... additional statuses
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
- **useTenantAccess**: Feature-specific access checking
- **useTenantType**: Tenant type validation
- **withTenantAccess**: Component protection HOC
- **TenantFeature**: Conditional rendering component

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
**Source Location:** Should be `/constants/ppe.ts` (referenced but not provided)
**Purpose:** Centralized PPE configuration including colors, icons, and database mappings

**Required Constants Structure:**
```typescript
export const PPE_COMPLIANCE_MAP: Record<string, string> = {
  'Vest': 'VestCompliance',
  'Gloves': 'GlovesCompliance',
  'Hard Hat': 'HardHatCompliance',
  'Ear Protection': 'EarProtectionCompliance',
  'Safety Glasses': 'SafetyGlassesCompliance',
  'Steel-toe Boots': 'Steel-toeBootsCompliance',
  'Respiratory Mask': 'RespiratoryMaskCompliance',
};

export const PPE_COLORS: Record<string, {
  background: string;
  text: string;
}> = {
  'Hard Hat': { background: '#FEF3C7', text: '#92400E' },
  'Safety Vest': { background: '#DBEAFE', text: '#1E40AF' },
  // ... other PPE colors
};

export const PPE_LINE_COLORS: Record<string, string> = {
  'Hard Hat': '#F59E0B',
  'Safety Vest': '#3B82F6',
  // ... other line colors
};

export function getPPEItemFromComplianceField(field: string): string | null {
  const reverseMap = Object.fromEntries(
    Object.entries(PPE_COMPLIANCE_MAP).map(([key, value]) => [value, key])
  );
  return reverseMap[field] || null;
}
```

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
- **Pagination Testing**: Verify limit/offset behavior
- **Filter Validation**: Test all filter parameter combinations
- **Status Updates**: Validate status change workflows
- **Permission Testing**: Ensure proper access control

#### Integration Testing Patterns
**Purpose:** Test complete alert management workflows

**Workflow Testing:**
- **Alert Creation to Resolution**: Full lifecycle testing
- **Filter Application**: End-to-end filtering validation
- **Status Management**: Complete status change workflows
- **Real-Time Updates**: Multi-user concurrent access testing

### Tenant Access Testing

#### Feature Access Testing
**Purpose:** Validate tenant-specific feature access control

**Test Categories:**
- **Static Feature Access**: Test base tenant feature availability
- **Dynamic Feature Control**: Test runtime feature enabling/disabling
- **Route Protection**: Validate HOC and server-side protection
- **Conditional Rendering**: Test TenantFeature component behavior

#### Settings Integration Testing
**Purpose:** Test dynamic feature control based on team settings

**Integration Points:**
- **Vendor Settings**: Test Farm tenant vendor feature control
- **Herd Management**: Test additional livestock features
- **Cache Invalidation**: Test access control cache updates
- **Error Handling**: Test network failures and recovery

### Calendar Component Testing

#### Date Range Testing Standards
**Purpose:** Comprehensive testing for calendar functionality

**Test Scenarios:**
- **Mode Switching**: Single date to range mode transitions
- **Range Selection**: Two-click range selection workflow
- **Date Validation**: Invalid date and range combinations
- **Visual States**: Proper highlighting and feedback
- **Edge Cases**: Month boundaries and leap year handling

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
};
```

---

## Missing Implementation Requirements

### Required New Files

#### 1. Centralized Constants File
**Location:** `/constants/ppe.ts`
**Purpose:** Centralize all PPE-related constants referenced throughout the codebase

#### 2. Common Types File
**Location:** `/types/common.ts`
**Purpose:** Centralize shared interfaces and types

#### 3. Alert Status API Endpoints
**Location:** `/pages/api/teams/[slug]/compliance-statuses/`
**Purpose:** CRUD operations for team compliance statuses

### Required Interface Standardization

#### 1. Zone Interface Centralization
**Issue:** Zone interfaces are defined inconsistently across components
**Solution:** Create centralized Zone and Location interfaces in `/types/common.ts`

#### 2. PPE Constants Centralization
**Issue:** PPE mappings and colors are defined inline in multiple files
**Solution:** Create `/constants/ppe.ts` with all PPE-related constants

#### 3. Alert Comment Interface
**Issue:** Comment structure is defined inline
**Solution:** Add to centralized Alert interface definition

### Architecture Improvements

#### 1. Error Boundary Integration
**Purpose:** Consistent error handling across alert management
**Implementation:** Add error boundaries to main alert components

#### 2. Loading State Standardization
**Purpose:** Consistent loading indicators
**Implementation:** Standardize loading component usage

#### 3. Cache Management Strategy
**Purpose:** Optimize performance for real-time updates
**Implementation:** Enhance SWR configuration and cache invalidation
