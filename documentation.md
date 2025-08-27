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
**Primary Domain:** Comprehensive business management systems with specialized industry modules

**Core Tenant Types:**
- **PPE (Personal Protective Equipment)**: Safety compliance monitoring for workplace environments
- **VisualInspection**: Inventory and point-of-sale management systems
- **Farm**: Comprehensive livestock and agricultural management platform
- **DEFAULT**: Basic functionality fallback for unconfigured tenants

### Farm Tenant Comprehensive Feature Set

#### Livestock Management System
**Core Purpose:** Complete livestock lifecycle management from birth to sale/processing
**Key Modules:**
- **Animal Management**: Individual animal tracking with classification (Calves, Stockers)
- **Breeding Records**: Comprehensive breeding program management
- **Health Records**: Vaccination, treatment, and medical history tracking
- **Weight Records**: Growth tracking and performance monitoring
- **Financial Tracking**: Cost analysis and profit/loss calculations

#### Herd Management Infrastructure
**Organizational Structure:**
- **Herds**: Logical groupings of animals for management purposes
- **Breeds**: Genetic lineage tracking and breed-specific management
- **Pastures**: Physical location management with capacity tracking
- **Medications**: Inventory management for veterinary supplies

#### Events and Timeline System
**Event Types Supported:**
- **Health Events**: VACCINATION, TREATMENT, ILLNESS, INJURY
- **Breeding Events**: BREEDING, CALVING, PREGNANCY_CHECK
- **Movement Events**: MOVEMENT, TRANSFER between pastures
- **Other Events**: Custom event types for farm-specific needs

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

**Definition:** A comprehensive system that manages different tenant types and controls feature access based on tenant capabilities. This system ensures that teams only access features relevant to their business model.

**Enhanced Tenant Types:**
- **PPE**: Safety compliance monitoring with features like dashboard, live-monitoring, analytics, reports, configure-ppe, alerts, devices
- **VisualInspection**: Inventory and POS management with inventory, pos, customers, dashboard, devices
- **Farm**: Comprehensive livestock management with dashboard, records, alerts, live-monitoring, configure-livestock, vendors, devices, animals, herds, breeding-records, health-records, weight-records, medications, pastures, events, analytics, financial
- **DEFAULT**: Basic functionality with dashboard and devices only

#### Centralized Data Structure Definitions

#### Farm-Specific Interface Definitions

**Animal Interface Definition:**
```typescript
interface Animal {
  id: string;
  tagNumber: string;
  name?: string;
  sex: 'Male' | 'Female';
  dateOfBirth: Date;
  status: 'Active' | 'Sold' | 'Deceased' | 'Cull';
  classification?: 'CALF' | 'STOCKER' | 'BREEDER' | 'BULL';
  breedId?: string;
  herdId?: string;
  damId?: string; // Mother's ID
  sireId?: string; // Father's ID
  currentPastureId?: string;
  acquisitionDate?: Date;
  acquisitionCost?: number;
  saleDate?: Date;
  salePrice?: number;
  causeOfDeath?: string;
  birthWeight?: number;
  weaningWeight?: number;
  yearlingWeight?: number;
  currentWeight?: number;
  notes?: string;
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface ExtendedAnimal extends Animal {
  breed?: { id: string; name: string };
  herd?: { id: string; name: string };
  dam?: { id: string; tagNumber: string; name?: string };
  sire?: { id: string; tagNumber: string; name?: string };
  currentPasture?: { id: string; name: string };
}
```

**Breeding Record Interface Definition:**
```typescript
interface BreedingRecord {
  id: string;
  cowId: string; // Female animal ID
  sireId: string; // Male animal ID
  breedingDate: Date;
  breedingType: 'NATURAL' | 'AI' | 'ET'; // Artificial Insemination, Embryo Transfer
  pregnancyCheckDate?: Date;
  pregnancyStatus?: 'CONFIRMED' | 'OPEN' | 'UNKNOWN';
  expectedCalvingDate?: Date;
  calvingDate?: Date;
  calfId?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

**Health Record Interface Definition:**
```typescript
interface HealthRecord {
  id: string;
  animalId: string;
  date: Date;
  recordType: 'VACCINATION' | 'TREATMENT' | 'ILLNESS' | 'INJURY' | 'CHECKUP';
  description: string;
  treatmentGiven?: string;
  medication?: string;
  dosage?: string;
  performedBy?: string;
  outcome?: string;
  followUpDate?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

**Weight Record Interface Definition:**
```typescript
interface WeightRecord {
  id: string;
  animalId: string;
  recordDate: Date;
  weightLbs: number;
  weightType?: 'BIRTH' | 'WEANING' | 'YEARLING' | 'STANDARD';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

**Animal Event Interface Definition:**
```typescript
interface AnimalEvent {
  id: string;
  animalId: string;
  eventDate: Date;
  eventType: AnimalEventType;
  notes?: string;
  cost?: number;
  pastureId?: string;
  batchEventId?: string;
  createdAt: Date;
  updatedAt: Date;
}

enum AnimalEventType {
  VACCINATION = 'VACCINATION',
  TREATMENT = 'TREATMENT',
  ILLNESS = 'ILLNESS',
  INJURY = 'INJURY',
  BREEDING = 'BREEDING',
  CALVING = 'CALVING',
  PREGNANCY_CHECK = 'PREGNANCY_CHECK',
  MOVEMENT = 'MOVEMENT',
  TRANSFER = 'TRANSFER',
  OTHER = 'OTHER'
}
```

**Financial Interface Definitions:**
```typescript
interface BalanceSheetEntry {
  id: string;
  teamId: string;
  date: Date;
  accountName: string;
  accountType: 'ASSET' | 'LIABILITY' | 'EQUITY';
  amount: number;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface AssetValuationEntry {
  id: string;
  teamId: string;
  date: Date;
  assetName: string;
  assetType: string;
  quantity: number;
  unitValue: number;
  totalValue: number;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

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

### Current Session Management Pattern Analysis
**Source Locations:** 
- `/pages/auth/login.tsx` - Login page with NextAuth integration
- `/pages/auth/join.tsx` - Registration page with session handling  
- `/pages/dashboard.tsx` - Dashboard with automatic redirection
- `/pages/index.tsx` - Landing page with authentication awareness
- `/lib/nextAuth.ts` - NextAuth configuration and providers
- `/lib/session.ts` - Session utility functions
- `/models/session.ts` - Session database operations
- `/components/account/ManageSessions.tsx` - Session management UI
- `/pages/_app.tsx` - Application-wide SessionProvider wrapper

**Current Implementation Status:**

#### Session Architecture Overview
**Pattern Used:** NextAuth.js with hybrid session strategy support (JWT and Database)
**Session Storage:** Configurable via `env.nextAuth.sessionStrategy` 
**Session Duration:** 30 days (`sessionMaxAge = 30 * 24 * 60 * 60`)
**Cookie Security:** Secure cookies when served over HTTPS

**Core Session Management Components:**
```typescript
// Session provider wrapper in _app.tsx
<SessionProvider session={session}>
  {/* Application content */}
</SessionProvider>

// Session utility function
export const getSession = async (req, res) => {
  const authOptions = getAuthOptions(req, res);
  return await getServerSession(req, res, authOptions);
};
```

#### Identified Critical Session Management Issue

**CRITICAL ISSUE: Incomplete Logout Session Cleanup**
**Problem Description:** When users logout and then attempt to login with a different account, the session doesn't load properly unless the page is manually refreshed between logout and login.

**Root Cause Analysis:**
1. **Incomplete NextAuth Session Clearance**: `signOut()` doesn't fully clear all session-related data
2. **SWR Cache Persistence**: Team data and other cached API responses persist after logout
3. **Client-Side State Retention**: React state and browser storage aren't properly cleared
4. **Cookie Cleanup Issues**: Session cookies may not be immediately invalidated
5. **Router State Contamination**: Next.js router state may retain previous user context

**Current Problematic Logout Implementation:**
```typescript
// Current logout pattern in ManageSessions.tsx - INCOMPLETE
const deleteSession = async (id: string) => {
  const response = await fetch(`/api/sessions/${id}`, {
    method: 'DELETE',
  });
  
  if (sessionToDelete.isCurrent) {
    window.location.reload(); // Basic reload - doesn't clear all state
  }
};
```

**Missing Logout Components:**
1. **No explicit logout button/functionality** in auth pages
2. **No comprehensive session cleanup** during logout process
3. **No SWR cache invalidation** on logout
4. **No localStorage/sessionStorage clearing**
5. **No proper redirect handling** after logout

#### Recommended Complete Logout Solution

**1. Enhanced Logout Function with Complete Cleanup:**
```typescript
// Comprehensive logout implementation needed
const performCompleteLogout = async () => {
  try {
    // Step 1: Clear SWR cache completely
    mutate(() => true, undefined, { revalidate: false });
    
    // Step 2: Clear browser storage
    localStorage.clear();
    sessionStorage.clear();
    
    // Step 3: Sign out from NextAuth with specific options
    await signOut({ 
      redirect: false,
      callbackUrl: '/auth/login'
    });
    
    // Step 4: Clear any remaining cookies manually
    document.cookie.split(";").forEach((c) => {
      const eqPos = c.indexOf("=");
      const name = eqPos > -1 ? c.substr(0, eqPos) : c;
      document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
    });
    
    // Step 5: Force complete page reload and redirect
    window.location.href = '/auth/login';
    
  } catch (error) {
    console.error('Logout error:', error);
    // Fallback: Force reload even if signOut fails
    window.location.href = '/auth/login';
  }
};
```

**2. Create Dedicated Logout Component:**
```typescript
// New component needed: /components/auth/LogoutButton.tsx
import { signOut } from 'next-auth/react';
import { mutate } from 'swr';

export default function LogoutButton({ 
  className, 
  children = 'Logout' 
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  const handleLogout = async () => {
    try {
      // Clear all SWR cache
      mutate(() => true, undefined, { revalidate: false });
      
      // Clear browser storage
      localStorage.clear();
      sessionStorage.clear();
      
      // Sign out and force redirect
      await signOut({ redirect: false });
      
      // Force complete page refresh to ensure clean state
      window.location.href = '/auth/login';
    } catch (error) {
      window.location.href = '/auth/login';
    }
  };

  return (
    <button onClick={handleLogout} className={className}>
      {children}
    </button>
  );
}
```

**3. Enhanced Session Validation for Login:**
```typescript
// Updated pattern needed for login.tsx
const { data: session, status } = useSession();

useEffect(() => {
  // Handle logout query parameter
  if (router.query.logout === 'true') {
    // Clear everything and redirect
    localStorage.clear();
    sessionStorage.clear();
    signOut({ redirect: false }).then(() => {
      router.replace('/auth/login', undefined, { shallow: true });
    });
    return;
  }
  
  // Enhanced session validation
  if (status === 'authenticated') {
    if (!session) {
      // Corrupted session - force logout
      signOut({ redirect: false }).then(() => {
        router.push('/auth/login');
      });
    } else {
      // Valid session - redirect
      router.push(redirectUrl);
    }
  }
}, [status, session, router.query.logout]);
```

**4. Dashboard Authentication Guard:**
```typescript
// Enhanced dashboard.tsx pattern needed
const { data: session, status } = useSession();
const { teams, isLoading, mutate: mutateTeams } = useTeams();

useEffect(() => {
  // Authentication check first
  if (status === 'unauthenticated') {
    router.push('/auth/login');
    return;
  }
  
  // Session integrity check
  if (status === 'authenticated' && !session) {
    // Clear cache and logout
    mutateTeams(undefined, { revalidate: false });
    signOut({ redirect: false }).then(() => {
      router.push('/auth/login');
    });
    return;
  }
  
  // Normal flow
  if (status === 'authenticated' && !isLoading && teams) {
    if (teams.length > 0) {
      router.push(`/teams/${teams[0].slug}/settings`);
    } else {
      router.push('teams?newTeam=true');
    }
  }
}, [status, session, isLoading, teams]);
```

**5. App-Level Session Provider Enhancement:**
```typescript
// Enhanced _app.tsx pattern needed
import { SWRConfig } from 'swr';

function MyApp({ Component, pageProps }: AppPropsWithLayout) {
  const { session, ...props } = pageProps;
  
  return (
    <SessionProvider 
      session={session}
      refetchInterval={5 * 60} // Refetch every 5 minutes
      refetchOnWindowFocus={true}
    >
      <SWRConfig
        value={{
          onError: (error) => {
            // Handle authentication errors globally
            if (error.status === 401) {
              signOut({ redirect: false });
              window.location.href = '/auth/login';
            }
          },
        }}
      >
        <Toaster />
        <ThemeProvider attribute="class">
          <NotificationProvider>
            {getLayout(<Component {...props} />)}
          </NotificationProvider>
        </ThemeProvider>
      </SWRConfig>
    </SessionProvider>
  );
}
```

#### Implementation Priority

**IMMEDIATE (Critical):**
1. Create comprehensive logout function with complete cleanup
2. Add logout functionality to navigation/user menu
3. Implement SWR cache clearing on logout
4. Add session validation to login page

**HIGH (Important):**
1. Enhance dashboard authentication guards
2. Add browser storage cleanup
3. Implement cookie clearing mechanism
4. Add logout query parameter handling

**MEDIUM (Beneficial):**
1. Add session integrity checks across the app
2. Implement global error handling for auth failures
3. Add session refresh mechanisms
4. Enhance loading states during auth transitions

#### Testing the Solution

**Test Scenarios:**
1. **Logout → Login Different User**: Should work without refresh
2. **Session Expiration**: Should redirect cleanly to login
3. **Multiple Tabs**: Logout in one tab should affect all tabs
4. **Corrupted Session**: Should handle gracefully with cleanup

**Verification Steps:**
1. Login with User A
2. Logout (should clear all data)
3. Login with User B (should work immediately)
4. Check that no User A data appears
5. Verify all browser storage is cleared

---

## Identified Session Management Issues Summary

### Critical Issues
1. **Incomplete Session Validation** - Components only check `status`, not session data integrity
2. **Missing Authentication Guards** - Dashboard and protected routes lack proper validation
3. **No Explicit Logout Functionality** - Missing comprehensive logout and cleanup
4. **Route Protection Gaps** - Potential unauthorized access to team resources

### Moderate Issues
1. **Inconsistent Authentication Patterns** - Different validation approaches across components
2. **Missing Session Recovery** - No handling for corrupted session states
3. **Limited Error Handling** - Insufficient authentication error management
4. **Team Access Validation** - Potential security gaps in team-based routes

### Minor Issues
1. **Social Provider UI Inconsistency** - Commented out but configured
2. **Missing Loading States** - Some components lack proper auth loading indicators
3. **Inconsistent Redirect Logic** - Different redirect patterns across auth pages
4. **Limited Session Feedback** - No user-facing session status information

### Security Strengths (Currently Implemented)
1. **CSRF Protection** - Built-in NextAuth CSRF handling
2. **Rate Limiting** - Login attempt limitations with account lockout
3. **Secure Cookies** - Proper cookie security for HTTPS
4. **Permission System** - Granular role-based access control
5. **Session Management UI** - User-facing session control interface
6. **Multiple Auth Providers** - Comprehensive provider support

**URGENT SECURITY GAP:** Incomplete logout cleanup creates potential security risks where previous user data might be accessible to subsequent users on the same device/browser.

---

## Page 4: User Management Definitions

### Current User Context Integration
**Authentication Flow Analysis:**

**User Session Data Access:**
- Currently limited to basic session status checking
- Missing comprehensive user profile integration
- No user role or permission validation visible

**Team Association Patterns:**
- Dashboard automatically redirects to first team's settings
- No explicit user-team relationship validation
- Potential security gap for unauthorized team access

**Missing User Management Features:**
1. **User Profile Management** - No user profile editing capabilities visible
2. **Team Role Management** - No role-based access control implementation
3. **User Activity Tracking** - No audit trail functionality visible
4. **Session Management UI** - No user-facing session control

### Integration Points Analysis
**Current Implementation Gaps:**
- Alert Comments: No user attribution system visible
- Status Updates: No user identification in status changes
- Access Logging: No user activity tracking implemented
- Animal Events: No user attribution in livestock events (farm tenant)
- Health Records: No veterinarian/staff attribution visible

---

## Identified Session Management Issues Summary

### Critical Issues
1. **Incomplete Session Validation** - Only checking status, not session data integrity
2. **Missing Logout Functionality** - No explicit logout components or flows
3. **Inadequate Session Cleanup** - No storage clearing or session invalidation
4. **Route Protection Gaps** - Dashboard and other routes lack authentication guards

### Moderate Issues
1. **Inconsistent Authentication Checks** - Different patterns across components
2. **Missing Session Recovery** - No handling for corrupted session states
3. **Limited Error Handling** - No comprehensive authentication error management

### Minor Issues
1. **Missing Loading States** - Some components lack proper loading indicators during auth
2. **Inconsistent Redirect Logic** - Different redirect patterns across auth pages
3. **Limited Session Feedback** - No user-facing session status information
## Identified Session Management Issues Summary

### Critical Issues
1. **Incomplete Session Validation** - Only checking status, not session data integrity
2. **Missing Logout Functionality** - No explicit logout components or flows
3. **Inadequate Session Cleanup** - No storage clearing or session invalidation
4. **Route Protection Gaps** - Dashboard and other routes lack authentication guards

### Moderate Issues
1. **Inconsistent Authentication Checks** - Different patterns across components
2. **Missing Session Recovery** - No handling for corrupted session states
3. **Limited Error Handling** - No comprehensive authentication error management

### Minor Issues
1. **Missing Loading States** - Some components lack proper loading indicators during auth
2. **Inconsistent Redirect Logic** - Different redirect patterns across auth pages
3. **Limited Session Feedback** - No user-facing session status information
  name?: string;
  sex: 'Male' | 'Female';
  dateOfBirth: string;
  status: string;
  classification?: string;
  breedId?: string;
  herdId?: string;
  damId?: string;
  sireId?: string;
  currentPastureId?: string;
  acquisitionDate?: string;
  acquisitionCost: string;
  saleDate?: string;
  salePrice: string;
  causeOfDeath?: string;
  birthWeight: string;
  weaningWeight: string;
  yearlingWeight: string;
  currentWeight: string;
  notes?: string;
  imageUrl?: string;
}
```

**AnimalFilters Component Definition:**
**Source Location:** `/components/animals/AnimalFilters.tsx`
**Purpose:** Advanced filtering interface for animal management

**Filter Options:**
- **Search Filter**: Tag number and name search with debouncing
- **Status Filter**: Active, Sold, Deceased, Cull status filtering
- **Sex Filter**: Male/Female filtering
- **Breed Filter**: Breed-specific filtering with dynamic breed list
- **Herd Filter**: Herd-specific filtering with dynamic herd list
- **Classification Filter**: CALF, STOCKER, BREEDER, BULL classification filtering

**AnimalAssignModal Component Definition:**
**Source Location:** `/components/animals/AnimalAssignModal.tsx`
**Purpose:** Bulk animal assignment to classifications (Calves, Stockers)

**Key Features:**
- **Multi-Select Interface**: Checkbox-based animal selection
- **Classification Target**: Assign animals to specific classifications
- **Search and Filter**: Find animals quickly within large herds
- **Batch Operations**: Efficient bulk updates for classification changes

#### Breeding Management Components

**BreedingRecordsTable Component Definition:**
**Source Location:** `/components/breeding/BreedingRecordsTable.tsx`
**Purpose:** Comprehensive breeding record management with pregnancy tracking

**Key Columns:**
- **Dam Information**: Female animal details with lineage
- **Sire Information**: Male animal details with lineage
- **Breeding Details**: Date, type (Natural, AI, ET), status
- **Pregnancy Tracking**: Check dates, expected calving, actual calving
- **Offspring Tracking**: Calf registration and linking

**BreedingRecordFormModal Component Definition:**
**Source Location:** `/components/breeding/BreedingRecordFormModal.tsx`
**Purpose:** Detailed breeding record creation and management

**Form Sections:**
- **Parent Selection**: Dam and sire selection with animal lookup
- **Breeding Details**: Date, type, and method recording
- **Pregnancy Management**: Check dates and status tracking
- **Calving Information**: Expected and actual calving dates
- **Offspring Registration**: Calf linking and registration

#### Health Management Components

**HealthRecordsTable Component Definition:**
**Source Location:** `/components/health/HealthRecordsTable.tsx`
**Purpose:** Medical record management for livestock health tracking

**Key Features:**
- **Record Type Classification**: Vaccination, treatment, illness, injury, checkup
- **Medication Tracking**: Dosage, administration, and withdrawal periods
- **Veterinarian Attribution**: Professional service tracking
- **Follow-up Management**: Scheduled follow-up appointments and care

**HealthRecordFormModal Component Definition:**
**Source Location:** `/components/health/HealthRecordFormModal.tsx`
**Purpose:** Comprehensive health record creation with medical details

**Medical Information Tracking:**
- **Diagnosis and Treatment**: Detailed medical descriptions
- **Medication Administration**: Drug names, dosages, administration routes
- **Professional Services**: Veterinarian information and costs
- **Outcome Tracking**: Treatment effectiveness and recovery notes

#### Event Management Components

**EventPageHeader Component Definition:**
**Source Location:** `/components/events/EventPageHeader.tsx`
**Purpose:** Event management interface with batch operation support

**EventTable Component Definition:**
**Source Location:** `/components/events/EventTable.tsx`
**Purpose:** Comprehensive event listing with filtering and timeline integration

**BatchEvent Component Definition:**
**Source Location:** `/components/events/BatchEvent.tsx`
**Purpose:** Bulk event creation for multiple animals simultaneously

**Key Capabilities:**
- **Multi-Animal Selection**: Herd-based or individual animal selection
- **Event Type Configuration**: Consistent event application across animals
- **Cost Distribution**: Optional cost tracking per event
- **Timeline Integration**: Automatic timeline entry creation

#### Financial Management Components

**BalanceSheetTable Component Definition:**
**Source Location:** `/components/financial/BalanceSheetTable.tsx`
**Purpose:** Financial tracking and balance sheet management

**AssetValuationTable Component Definition:**
**Source Location:** `/components/financial/AssetValuationTable.tsx`
**Purpose:** Asset valuation tracking for livestock and equipment

**UploadSheet Component Definition:**
**Source Location:** `/components/financial/UploadSheet.tsx`
**Purpose:** CSV upload interface for bulk financial data import

#### Dashboard Components

**StatCard Component Definition:**
**Source Location:** `/components/dashboard/StatCard.tsx`
**Purpose:** Key metric display with navigation integration

**SummaryCard Component Definition:**
**Source Location:** `/components/dashboard/SummaryCard.tsx`
**Purpose:** Grid-based data overview with action links

**ListCard Component Definition:**
**Source Location:** `/components/dashboard/ListCard.tsx`
**Purpose:** Compact list display for related data items

**ExtendedListCard Component Definition:**
**Source Location:** `/components/dashboard/ExtendedListCard.tsx`
**Purpose:** Enhanced list display with icons and detailed information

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

### Team Status Management Components

#### useTeamStatus Hook Definition
**Source Location:** `/hooks/useTeamStatus.ts`
**Purpose:** Comprehensive team compliance status management with CRUD operations and modal control

**Definition:** A specialized hook that manages team compliance statuses including creation, updates, deletion, and UI state management for status-related modals.

---

## Page 6: API Endpoint Definitions

### External PPE Compliance API System

#### External Data Ingestion Endpoints
**Source Locations:**
- `/pages/api/external/addCompliance.ts` - Single compliance record ingestion
- `/pages/api/external/addPPEHelper.ts` - Shared compliance processing logic

**Purpose:** Secure external API system for ingesting PPE compliance data from third-party monitoring systems, with automatic device provisioning and data transformation capabilities.

**Core API Pattern:**

**Single Compliance Record Endpoint:**
```typescript
POST /api/external/addCompliance
Headers: {
  'x-api-key': 'team-specific-api-key'
}
Body: {
  workerid: string;
  filterid: string; // Format: "device_location_environment|filter_type"
  timestamp: string | Date;
  compliances?: Record<string, any>;
  event_image_perma_url?: string | null;
}
Response: {
  success: boolean;
  message: string;
  data: PPECompliance;
}
```

#### Data Transformation and Processing Pipeline

**Compliance Value Transformation Logic:**
```typescript
function transformComplianceValues(compliances: Record<string, any>): Record<string, string> {
  // Transformation rules:
  // - null values → "No" (violation)
  // - "false" values → "No" (violation)  
  // - "true"/true values → "Yes" (compliant)
  // - Other values → String conversion
}
```

**Device Auto-Provisioning System:**
The system automatically handles device registration during compliance data ingestion:

1. **Filter ID Parsing**: Extracts device serial number from filter ID format
   - Input: `"db8cam13_lehighhansonteh_prd|saferack_person"`
   - Extracted: `"db8cam13"`

2. **Device Lookup**: Searches for existing device by serial number
3. **FilterDevice Creation**: Creates linking record between device and filter ID
4. **Error Handling**: Throws descriptive errors if device not found

**Data Flow During Retrieval Call:**

1. **Authentication Phase:**
   - API key validation using `withApiKeyAuth` middleware
   - Team-specific access control verification

2. **Data Validation:**
   - Required field validation (workerid, filterid, timestamp)
   - Input sanitization and type checking

3. **Device Resolution:**
   - Filter device lookup by filterId
   - Auto-creation if not found (with device existence check)
   - Serial number extraction and device matching

4. **Data Transformation:**
   - Compliance values normalized to "Yes"/"No" format
   - Image URL processing and validation
   - Timestamp conversion to Date object

5. **Database Insertion:**
   - PPECompliance record creation with:
     - Worker identification
     - Device/filter association
     - Transformed compliance data
     - Default severity setting (NOT_SET)
     - Optional image URL attachment

6. **Response Generation:**
   - Success confirmation with created record data
   - Error handling with descriptive messages

**Enhanced Compliance Logic Integration:**
The external API integrates with the enhanced compliance validation system:

- **Incoming Data**: External systems can send various formats
- **Normalization**: All values converted to standardized "Yes"/"No" format
- **Downstream Processing**: Dashboard and analytics consume normalized data
- **Consistency**: Ensures uniform compliance state representation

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

### Farm Management Components

#### Animal Management Components

**AnimalsPageHeader Component Definition:**
**Source Location:** `/components/animals/AnimalsPageHeader.tsx`
**Purpose:** Specialized header for animal management with quick actions

**Key Features:**
- **Add Animal Button**: Direct animal creation with modal trigger
- **Add Breed Button**: Quick breed creation for animal classification
- **Navigation Breadcrumbs**: Clear navigation context within herd management

**AnimalTable Component Definition:**
**Source Location:** `/components/animals/AnimalTable.tsx`
**Purpose:** Comprehensive animal listing with advanced filtering and pagination

**Key Capabilities:**
- **Multi-Column Display**: Tag number, name, sex, date of birth, status, breed, herd
- **Inline Actions**: Edit, delete, view timeline actions per animal
- **Classification Support**: Adapts display based on animal type (calf, stocker, general)
- **Pagination Integration**: Server-side pagination with configurable page sizes
- **Empty State Handling**: Context-aware empty states with appropriate actions
- **Timeline Integration**: Quick access to animal history and events

**AnimalFormModal Component Definition:**
**Source Location:** `/components/animals/AnimalFormModal.tsx`
**Purpose:** Comprehensive animal creation and editing modal

**Form Structure:**
```typescript
interface AnimalFormValues {
  tagNumber: string;
  name?: string;
  sex: 'Male' | 'Female';
  dateOfBirth: string;
  status: string;
  classification?: string;
  breedId?: string;
  herdId?: string;
  damId?: string;
  sireId?: string;
  currentPastureId?: string;
  acquisitionDate?: string;
  acquisitionCost: string;
  saleDate?: string;
  salePrice: string;
  causeOfDeath?: string;
  birthWeight: string;
  weaningWeight: string;
  yearlingWeight: string;
  currentWeight: string;
  notes?: string;
  imageUrl?: string;
}
```

**AnimalFilters Component Definition:**
**Source Location:** `/components/animals/AnimalFilters.tsx`
**Purpose:** Advanced filtering interface for animal management

**Filter Options:**
- **Search Filter**: Tag number and name search with debouncing
- **Status Filter**: Active, Sold, Deceased, Cull status filtering
- **Sex Filter**: Male/Female filtering
- **Breed Filter**: Breed-specific filtering with dynamic breed list
- **Herd Filter**: Herd-specific filtering with dynamic herd list
- **Classification Filter**: CALF, STOCKER, BREEDER, BULL classification filtering

**AnimalAssignModal Component Definition:**
**Source Location:** `/components/animals/AnimalAssignModal.tsx`
**Purpose:** Bulk animal assignment to classifications (Calves, Stockers)

**Key Features:**
- **Multi-Select Interface**: Checkbox-based animal selection
- **Classification Target**: Assign animals to specific classifications
- **Search and Filter**: Find animals quickly within large herds
- **Batch Operations**: Efficient bulk updates for classification changes

#### Breeding Management Components

**BreedingRecordsTable Component Definition:**
**Source Location:** `/components/breeding/BreedingRecordsTable.tsx`
**Purpose:** Comprehensive breeding record management with pregnancy tracking

**Key Columns:**
- **Dam Information**: Female animal details with lineage
- **Sire Information**: Male animal details with lineage
- **Breeding Details**: Date, type (Natural, AI, ET), status
- **Pregnancy Tracking**: Check dates, expected calving, actual calving
- **Offspring Tracking**: Calf registration and linking

**BreedingRecordFormModal Component Definition:**
**Source Location:** `/components/breeding/BreedingRecordFormModal.tsx`
**Purpose:** Detailed breeding record creation and management

**Form Sections:**
- **Parent Selection**: Dam and sire selection with animal lookup
- **Breeding Details**: Date, type, and method recording
- **Pregnancy Management**: Check dates and status tracking
- **Calving Information**: Expected and actual calving dates
- **Offspring Registration**: Calf linking and registration

#### Health Management Components

**HealthRecordsTable Component Definition:**
**Source Location:** `/components/health/HealthRecordsTable.tsx`
**Purpose:** Medical record management for livestock health tracking

**Key Features:**
- **Record Type Classification**: Vaccination, treatment, illness, injury, checkup
- **Medication Tracking**: Dosage, administration, and withdrawal periods
- **Veterinarian Attribution**: Professional service tracking
- **Follow-up Management**: Scheduled follow-up appointments and care

**HealthRecordFormModal Component Definition:**
**Source Location:** `/components/health/HealthRecordFormModal.tsx`
**Purpose:** Comprehensive health record creation with medical details

**Medical Information Tracking:**
- **Diagnosis and Treatment**: Detailed medical descriptions
- **Medication Administration**: Drug names, dosages, administration routes
- **Professional Services**: Veterinarian information and costs
- **Outcome Tracking**: Treatment effectiveness and recovery notes

#### Event Management Components

**EventPageHeader Component Definition:**
**Source Location:** `/components/events/EventPageHeader.tsx`
**Purpose:** Event management interface with batch operation support

**EventTable Component Definition:**
**Source Location:** `/components/events/EventTable.tsx`
**Purpose:** Comprehensive event listing with filtering and timeline integration

**BatchEvent Component Definition:**
**Source Location:** `/components/events/BatchEvent.tsx`
**Purpose:** Bulk event creation for multiple animals simultaneously

**Key Capabilities:**
- **Multi-Animal Selection**: Herd-based or individual animal selection
- **Event Type Configuration**: Consistent event application across animals
- **Cost Distribution**: Optional cost tracking per event
- **Timeline Integration**: Automatic timeline entry creation

#### Financial Management Components

**BalanceSheetTable Component Definition:**
**Source Location:** `/components/financial/BalanceSheetTable.tsx`
**Purpose:** Financial tracking and balance sheet management

**AssetValuationTable Component Definition:**
**Source Location:** `/components/financial/AssetValuationTable.tsx`
**Purpose:** Asset valuation tracking for livestock and equipment

**UploadSheet Component Definition:**
**Source Location:** `/components/financial/UploadSheet.tsx`
**Purpose:** CSV upload interface for bulk financial data import

#### Dashboard Components

**StatCard Component Definition:**
**Source Location:** `/components/dashboard/StatCard.tsx`
**Purpose:** Key metric display with navigation integration

**SummaryCard Component Definition:**
**Source Location:** `/components/dashboard/SummaryCard.tsx`
**Purpose:** Grid-based data overview with action links

**ListCard Component Definition:**
**Source Location:** `/components/dashboard/ListCard.tsx`
**Purpose:** Compact list display for related data items

**ExtendedListCard Component Definition:**
**Source Location:** `/components/dashboard/ExtendedListCard.tsx`
**Purpose:** Enhanced list display with icons and detailed information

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

### Team Status Management Components

#### useTeamStatus Hook Definition
**Source Location:** `/hooks/useTeamStatus.ts`
**Purpose:** Comprehensive team compliance status management with CRUD operations and modal control

**Definition:** A specialized hook that manages team compliance statuses including creation, updates, deletion, and UI state management for status-related modals.

---

## Page 6: API Endpoint Definitions

### External PPE Compliance API System

#### External Data Ingestion Endpoints
**Source Locations:**
- `/pages/api/external/addCompliance.ts` - Single compliance record ingestion
- `/pages/api/external/addPPEHelper.ts` - Shared compliance processing logic

**Purpose:** Secure external API system for ingesting PPE compliance data from third-party monitoring systems, with automatic device provisioning and data transformation capabilities.

**Core API Pattern:**

**Single Compliance Record Endpoint:**
```typescript
POST /api/external/addCompliance
Headers: {
  'x-api-key': 'team-specific-api-key'
}
Body: {
  workerid: string;
  filterid: string; // Format: "device_location_environment|filter_type"
  timestamp: string | Date;
  compliances?: Record<string, any>;
  event_image_perma_url?: string | null;
}
Response: {
  success: boolean;
  message: string;
  data: PPECompliance;
}
```

#### Data Transformation and Processing Pipeline

**Compliance Value Transformation Logic:**
```typescript
function transformComplianceValues(compliances: Record<string, any>): Record<string, string> {
  // Transformation rules:
  // - null values → "No" (violation)
  // - "false" values → "No" (violation)  
  // - "true"/true values → "Yes" (compliant)
  // - Other values → String conversion
}
```

**Device Auto-Provisioning System:**
The system automatically handles device registration during compliance data ingestion:

1. **Filter ID Parsing**: Extracts device serial number from filter ID format
   - Input: `"db8cam13_lehighhansonteh_prd|saferack_person"`
   - Extracted: `"db8cam13"`

2. **Device Lookup**: Searches for existing device by serial number
3. **FilterDevice Creation**: Creates linking record between device and filter ID
4. **Error Handling**: Throws descriptive errors if device not found

**Data Flow During Retrieval Call:**

1. **Authentication Phase:**
   - API key validation using `withApiKeyAuth` middleware
   - Team-specific access control verification

2. **Data Validation:**
   - Required field validation (workerid, filterid, timestamp)
   - Input sanitization and type checking

3. **Device Resolution:**
   - Filter device lookup by filterId
   - Auto-creation if not found (with device existence check)
   - Serial number extraction and device matching

4. **Data Transformation:**
   - Compliance values normalized to "Yes"/"No" format
   - Image URL processing and validation
   - Timestamp conversion to Date object

5. **Database Insertion:**
   - PPECompliance record creation with:
     - Worker identification
     - Device/filter association
     - Transformed compliance data
     - Default severity setting (NOT_SET)
     - Optional image URL attachment

6. **Response Generation:**
   - Success confirmation with created record data
   - Error handling with descriptive messages

**Enhanced Compliance Logic Integration:**
The external API integrates with the enhanced compliance validation system:

- **Incoming Data**: External systems can send various formats
- **Normalization**: All values converted to standardized "Yes"/"No" format
- **Downstream Processing**: Dashboard and analytics consume normalized data
- **Consistency**: Ensures uniform compliance state representation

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

### Farm Management Components

#### Animal Management Components

**AnimalsPageHeader Component Definition:**
**Source Location:** `/components/animals/AnimalsPageHeader.tsx`
**Purpose:** Specialized header for animal management with quick actions

**Key Features:**
- **Add Animal Button**: Direct animal creation with modal trigger
- **Add Breed Button**: Quick breed creation for animal classification
- **Navigation Breadcrumbs**: Clear navigation context within herd management

**AnimalTable Component Definition:**
**Source Location:** `/components/animals/AnimalTable.tsx`
**Purpose:** Comprehensive animal listing with advanced filtering and pagination

**Key Capabilities:**
- **Multi-Column Display**: Tag number, name, sex, date of birth, status, breed, herd
- **Inline Actions**: Edit, delete, view timeline actions per animal
- **Classification Support**: Adapts display based on animal type (calf, stocker, general)
- **Pagination Integration**: Server-side pagination with configurable page sizes
- **Empty State Handling**: Context-aware empty states with appropriate actions
- **Timeline Integration**: Quick access to animal history and events

**AnimalFormModal Component Definition:**
**Source Location:** `/components/animals/AnimalFormModal.tsx`
**Purpose:** Comprehensive animal creation and editing modal

**Form Structure:**
```typescript
interface AnimalFormValues {
  tagNumber: string;
  name?: string;
  sex: 'Male' | 'Female';
  dateOfBirth: string;
  status: string;
  classification?: string;
  breedId?: string;
  herdId?: string;
  damId?: string;
  sireId?: string;
  currentPastureId?: string;
  acquisitionDate?: string;
  acquisitionCost: string;
  saleDate?: string;
  salePrice: string;
  causeOfDeath?: string;
  birthWeight: string;
  weaningWeight: string;
  yearlingWeight: string;
  currentWeight: string;
  notes?: string;
  imageUrl?: string;
}
```

**AnimalFilters Component Definition:**
**Source Location:** `/components/animals/AnimalFilters.tsx`
**Purpose:** Advanced filtering interface for animal management

**Filter Options:**
- **Search Filter**: Tag number and name search with debouncing
- **Status Filter**: Active, Sold, Deceased, Cull status filtering
- **Sex Filter**: Male/Female filtering
- **Breed Filter**: Breed-specific filtering with dynamic breed list
- **Herd Filter**: Herd-specific filtering with dynamic herd list
- **Classification Filter**: CALF, STOCKER, BREEDER, BULL classification filtering

**AnimalAssignModal Component Definition:**
**Source Location:** `/components/animals/AnimalAssignModal.tsx`
**Purpose:** Bulk animal assignment to classifications (Calves, Stockers)

**Key Features:**
- **Multi-Select Interface**: Checkbox-based animal selection
- **Classification Target**: Assign animals to specific classifications
- **Search and Filter**: Find animals quickly within large herds
- **Batch Operations**: Efficient bulk updates for classification changes

#### Breeding Management Components

**BreedingRecordsTable Component Definition:**
**Source Location:** `/components/breeding/BreedingRecordsTable.tsx`
**Purpose:** Comprehensive breeding record management with pregnancy tracking

**Key Columns:**
- **Dam Information**: Female animal details with lineage
- **Sire Information**: Male animal details with lineage
- **Breeding Details**: Date, type (Natural, AI, ET), status
- **Pregnancy Tracking**: Check dates, expected calving, actual calving
- **Offspring Tracking**: Calf registration and linking

**BreedingRecordFormModal Component Definition:**
**Source Location:** `/components/breeding/BreedingRecordFormModal.tsx`
**Purpose:** Detailed breeding record creation and management

**Form Sections:**
- **Parent Selection**: Dam and sire selection with animal lookup
- **Breeding Details**: Date, type, and method recording
- **Pregnancy Management**: Check dates and status tracking
- **Calving Information**: Expected and actual calving dates
- **Offspring Registration**: Calf linking and registration

#### Health Management Components

**HealthRecordsTable Component Definition:**
**Source Location:** `/components/health/HealthRecordsTable.tsx`
**Purpose:** Medical record management for livestock health tracking

**Key Features:**
- **Record Type Classification**: Vaccination, treatment, illness, injury, checkup
- **Medication Tracking**: Dosage, administration, and withdrawal periods
- **Veterinarian Attribution**: Professional service tracking
- **Follow-up Management**: Scheduled follow-up appointments and care

**HealthRecordFormModal Component Definition:**
**Source Location:** `/components/health/HealthRecordFormModal.tsx`
**Purpose:** Comprehensive health record creation with medical details

**Medical Information Tracking:**
- **Diagnosis and Treatment**: Detailed medical descriptions
- **Medication Administration**: Drug names, dosages, administration routes
- **Professional Services**: Veterinarian information and costs
- **Outcome Tracking**: Treatment effectiveness and recovery notes

#### Event Management Components

**EventPageHeader Component Definition:**
**Source Location:** `/components/events/EventPageHeader.tsx`
**Purpose:** Event management interface with batch operation support

**EventTable Component Definition:**
**Source Location:** `/components/events/EventTable.tsx`
**Purpose:** Comprehensive event listing with filtering and timeline integration

**BatchEvent Component Definition:**
**Source Location:** `/components/events/BatchEvent.tsx`
**Purpose:** Bulk event creation for multiple animals simultaneously

**Key Capabilities:**
- **Multi-Animal Selection**: Herd-based or individual animal selection
- **Event Type Configuration**: Consistent event application across animals
- **Cost Distribution**: Optional cost tracking per event
- **Timeline Integration**: Automatic timeline entry creation

#### Financial Management Components

**BalanceSheetTable Component Definition:**
**Source Location:** `/components/financial/BalanceSheetTable.tsx`
**Purpose:** Financial tracking and balance sheet management

**AssetValuationTable Component Definition:**
**Source Location:** `/components/financial/AssetValuationTable.tsx`
**Purpose:** Asset valuation tracking for livestock and equipment

**UploadSheet Component Definition:**
**Source Location:** `/components/financial/UploadSheet.tsx`
**Purpose:** CSV upload interface for bulk financial data import

#### Dashboard Components

**StatCard Component Definition:**
**Source Location:** `/components/dashboard/StatCard.tsx`
**Purpose:** Key metric display with navigation integration

**SummaryCard Component Definition:**
**Source Location:** `/components/dashboard/SummaryCard.tsx`
**Purpose:** Grid-based data overview with action links

**ListCard Component Definition:**
**Source Location:** `/components/dashboard/ListCard.tsx`
**Purpose:** Compact list display for related data items

**ExtendedListCard Component Definition:**
**Source Location:** `/components/dashboard/ExtendedListCard.tsx`
**Purpose:** Enhanced list display with icons and detailed information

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

### Team Status Management Components

#### useTeamStatus Hook Definition
**Source Location:** `/hooks/useTeamStatus.ts`
**Purpose:** Comprehensive team compliance status management with CRUD operations and modal control

**Definition:** A specialized hook that manages team compliance statuses including creation, updates, deletion, and UI state management for status-related modals.

---

## Page 6: API Endpoint Definitions

### External PPE Compliance API System

#### External Data Ingestion Endpoints
**Source Locations:**
- `/pages/api/external/addCompliance.ts` - Single compliance record ingestion
- `/pages/api/external/addPPEHelper.ts` - Shared compliance processing logic

**Purpose:** Secure external API system for ingesting PPE compliance data from third-party monitoring systems, with automatic device provisioning and data transformation capabilities.

**Core API Pattern:**

**Single Compliance Record Endpoint:**
```typescript
POST /api/external/addCompliance
Headers: {
  'x-api-key': 'team-specific-api-key'
}
Body: {
  workerid: string;
  filterid: string; // Format: "device_location_environment|filter_type"
  timestamp: string | Date;
  compliances?: Record<string, any>;
  event_image_perma_url?: string | null;
}
Response: {
  success: boolean;
  message: string;
  data: PPECompliance;
}
```

#### Data Transformation and Processing Pipeline

**Compliance Value Transformation Logic:**
```typescript
function transformComplianceValues(compliances: Record<string, any>): Record<string, string> {
  // Transformation rules:
  // - null values → "No" (violation)
  // - "false" values → "No" (violation)  
  // - "true"/true values → "Yes" (compliant)
  // - Other values → String conversion
}
```

**Device Auto-Provisioning System:**
The system automatically handles device registration during compliance data ingestion:

1. **Filter ID Parsing**: Extracts device serial number from filter ID format
   - Input: `"db8cam13_lehighhansonteh_prd|saferack_person"`
   - Extracted: `"db8cam13"`

2. **Device Lookup**: Searches for existing device by serial number
3. **FilterDevice Creation**: Creates linking record between device and filter ID
4. **Error Handling**: Throws descriptive errors if device not found

**Data Flow During Retrieval Call:**

1. **Authentication Phase:**
   - API key validation using `withApiKeyAuth` middleware
   - Team-specific access control verification

2. **Data Validation:**
   - Required field validation (workerid, filterid, timestamp)
   - Input sanitization and type checking

3. **Device Resolution:**
   - Filter device lookup by filterId
   - Auto-creation if not found (with device existence check)
   - Serial number extraction and device matching

4. **Data Transformation:**
   - Compliance values normalized to "Yes"/"No" format
   - Image URL processing and validation
   - Timestamp conversion to Date object

5. **Database Insertion:**
   - PPECompliance record creation with:
     - Worker identification
     - Device/filter association
     - Transformed compliance data
     - Default severity setting (NOT_SET)
     - Optional image URL attachment

6. **Response Generation:**
   - Success confirmation with created record data
   - Error handling with descriptive messages

**Enhanced Compliance Logic Integration:**
The external API integrates with the enhanced compliance validation system:

- **Incoming Data**: External systems can send various formats
- **Normalization**: All values converted to standardized "Yes"/"No" format
- **Downstream Processing**: Dashboard and analytics consume normalized data
- **Consistency**: Ensures uniform compliance state representation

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

### Farm Management Components

#### Animal Management Components

**AnimalsPageHeader Component Definition:**
**Source Location:** `/components/animals/AnimalsPageHeader.tsx`
**Purpose:** Specialized header for animal management with quick actions

**Key Features:**
- **Add Animal Button**: Direct animal creation with modal trigger
- **Add Breed Button**: Quick breed creation for animal classification
- **Navigation Breadcrumbs**: Clear navigation context within herd management

**AnimalTable Component Definition:**
**Source Location:** `/components/animals/AnimalTable.tsx`
**Purpose:** Comprehensive animal listing with advanced filtering and pagination

**Key Capabilities:**
- **Multi-Column Display**: Tag number, name, sex, date of birth, status, breed, herd
- **Inline Actions**: Edit, delete, view timeline actions per animal
- **Classification Support**: Adapts display based on animal type (calf, stocker, general)
- **Pagination Integration**: Server-side pagination with configurable page sizes
- **Empty State Handling**: Context-aware empty states with appropriate actions
- **Timeline Integration**: Quick access to animal history and events

**AnimalFormModal Component Definition:**
**Source Location:** `/components/animals/AnimalFormModal.tsx`
**Purpose:** Comprehensive animal creation and editing modal

**Form Structure:**
```typescript
interface AnimalFormValues {
  tagNumber: string;
  name?: string;
  sex: 'Male' | 'Female';
  dateOfBirth: string;
  status: string;
  classification?: string;
  breedId?: string;
  herdId?: string;
  damId?: string;
  sireId?: string;
  currentPastureId?: string;
  acquisitionDate?: string;
  acquisitionCost: string;
  saleDate?: string;
  salePrice: string;
  causeOfDeath?: string;
  birthWeight: string;
  weaningWeight: string;
  yearlingWeight: string;
  currentWeight: string;
  notes?: string;
  imageUrl?: string;
}
```

**AnimalFilters Component Definition:**
**Source Location:** `/components/animals/AnimalFilters.tsx`
**Purpose:** Advanced filtering interface for animal management

**Filter Options:**
- **Search Filter**: Tag number and name search with debouncing
- **Status Filter**: Active, Sold, Deceased, Cull status filtering
- **Sex Filter**: Male/Female filtering
- **Breed Filter**: Breed-specific filtering with dynamic breed list
- **Herd Filter**: Herd-specific filtering with dynamic herd list
- **Classification Filter**: CALF, STOCKER, BREEDER, BULL classification filtering

**AnimalAssignModal Component Definition:**
**Source Location:** `/components/animals/AnimalAssignModal.tsx`
**Purpose:** Bulk animal assignment to classifications (Calves, Stockers)

**Key Features:**
- **Multi-Select Interface**: Checkbox-based animal selection
- **Classification Target**: Assign animals to specific classifications
- **Search and Filter**: Find animals quickly within large herds
- **Batch Operations**: Efficient bulk updates for classification changes

#### Breeding Management Components

**BreedingRecordsTable Component Definition:**
**Source Location:** `/components/breeding/BreedingRecordsTable.tsx`
**Purpose:** Comprehensive breeding record management with pregnancy tracking

**Key Columns:**
- **Dam Information**: Female animal details with lineage
- **Sire Information**: Male animal details with lineage
- **Breeding Details**: Date, type (Natural, AI, ET), status
- **Pregnancy Tracking**: Check dates, expected calving, actual calving
- **Offspring Tracking**: Calf registration and linking

**BreedingRecordFormModal Component Definition:**
**Source Location:** `/components/breeding/BreedingRecordFormModal.tsx`
**Purpose:** Detailed breeding record creation and management

**Form Sections:**
- **Parent Selection**: Dam and sire selection with animal lookup
- **Breeding Details**: Date, type, and method recording
- **Pregnancy Management**: Check dates and status tracking
- **Calving Information**: Expected and actual calving dates
- **Offspring Registration**: Calf linking and registration

#### Health Management Components

**HealthRecordsTable Component Definition:**
**Source Location:** `/components/health/HealthRecordsTable.tsx`
**Purpose:** Medical record management for livestock health tracking

**Key Features:**
- **Record Type Classification**: Vaccination, treatment, illness, injury, checkup
- **Medication Tracking**: Dosage, administration, and withdrawal periods
- **Veterinarian Attribution**: Professional service tracking
- **Follow-up Management**: Scheduled follow-up appointments and care

**HealthRecordFormModal Component Definition:**
**Source Location:** `/components/health/HealthRecordFormModal.tsx`
**Purpose:** Comprehensive health record creation with medical details

**Medical Information Tracking:**
- **Diagnosis and Treatment**: Detailed medical descriptions
- **Medication Administration**: Drug names, dosages, administration routes
- **Professional Services**: Veterinarian information and costs
- **Outcome Tracking**: Treatment effectiveness and recovery notes

#### Event Management Components

**EventPageHeader Component Definition:**
**Source Location:** `/components/events/EventPageHeader.tsx`
6. Financial calculation method changes
7. Event system modifications or new event types
8. Analytics calculation updates
9. New hook implementations or modifications
10. Timeline system changes

**Regular Review Schedule:**
- **Weekly**: Review and update component usage patterns for active development
- **Monthly**: Review and update farm management component usage patterns
- **Quarterly**: Validate all livestock API endpoint documentation
- **Release Cycles**: Update with any new farm features or breaking changes
- **Seasonal**: Review and update based on farming season requirements

**Farm-Specific Documentation Requirements:**
- **Breeding Season Updates**: Document breeding program changes
- **Health Protocol Updates**: Update vaccination and treatment protocols
- **Financial Period Updates**: Update financial reporting requirements
- **Regulatory Compliance**: Document any livestock regulation changes
- **Technology Updates**: Document new integration capabilities
- **Performance Updates**: Document optimization changes and benchmarks

**Testing Documentation Requirements:**
- **Test Coverage Updates**: Document new test scenarios and patterns
- **Performance Benchmarks**: Update performance testing requirements
- **Mock Data Updates**: Maintain realistic test data patterns
- **Integration Test Updates**: Document workflow testing patterns

This documentation serves as the definitive guide for the comprehensive Farm tenant system and should be maintained as the single source of truth for architectural decisions and implementation patterns across all livestock management features. The documentation now covers the complete spectrum of farm management functionality including specialized pages, advanced hooks, financial systems, analytics, and comprehensive testing patterns.
