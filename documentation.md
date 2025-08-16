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

### Centralized Data Structure Definitions

#### Zone Interface Definition
**Source Location:** `/services/zoneService.ts`
**Purpose:** Standardized data structure for representing zones across all team tenant types

**Definition:** A zone represents a logical area within a location where devices can be deployed and animals can be managed. Zones serve as organizational units that help teams manage their physical spaces effectively.

**Key Properties:**
- **Identity Fields**: Unique identifiers and naming for zone recognition
- **Location Association**: Links zones to their parent locations
- **Device Management**: Tracks devices deployed within the zone
- **Tenant-Specific Extensions**: Optional fields for specific tenant types (e.g., pastures for Farm tenants)
- **Audit Information**: Creation and modification timestamps

**Usage Guidelines:**
- **Import Source**: Always import from the centralized service location
- **Consistency Requirement**: Do not create duplicate zone interfaces in other files
- **Extension Pattern**: Extend this interface for additional fields rather than creating new ones
- **Tenant Awareness**: Handle optional tenant-specific properties appropriately

**Integration Points:**
- **Device Management**: Zones contain and organize devices
- **Location Hierarchy**: Zones belong to locations within the organizational structure
- **Tenant Features**: Different tenant types may utilize zone properties differently

---

## Page 7: Frontend Component Definitions

### PPE Dashboard Component Definition
**Source Location:** `/components/teamDashboard/ppe/PPEDashboard.tsx`
**Purpose:** Main dashboard interface for PPE compliance monitoring and management

**Definition:** A comprehensive dashboard that provides real-time visibility into PPE compliance status, violation trends, and system health for teams focused on safety management.

**Key Capabilities:**
- **Real-Time Monitoring**: Displays live PPE compliance data and violation alerts
- **Date-Based Analysis**: Allows filtering and analysis of compliance data by specific dates
- **Team-Specific Configuration**: Adapts to show only PPE items configured for the specific team
- **Integrated Analytics**: Combines compliance metrics, violation analysis, and system status

**Usage Pattern:** Used as the primary interface for teams with PPE tenant type to monitor safety compliance across their locations and zones.

**Integration Dependencies:**
- **ComplianceData Hook**: Fetches team-specific compliance metrics
- **Alerts System**: Displays and manages real-time violation alerts
- **Theme System**: Applies team-specific branding and colors

### RealtimeAlertCard Component Definition
**Source Location:** `/components/teamDashboard/ppe/RealtimeAlertCard.tsx`
**Purpose:** Displays real-time PPE violation alerts with team-specific violation indicators

**Definition:** A specialized alert display component that shows current PPE violations and provides visual indicators for missing safety equipment specific to the team's configuration.

**Key Capabilities:**
- **Team-Aware Display**: Shows only PPE items that are configured and active for the team
- **Missing Equipment Indicators**: Visual representation of violation counts with appropriate PPE icons
- **Alert Filtering**: Provides filtering options for different alert states and priorities
- **Real-Time Updates**: Automatically refreshes with new violation data
- **Pagination Support**: Handles large volumes of alerts with pagination controls

**Behavioral Patterns:**
- **Zero-Count Display**: Shows team PPE items even when violation count is zero to maintain awareness
- **Dynamic Content**: Adapts the number and type of PPE indicators based on team configuration
- **Interactive Elements**: Allows users to resolve alerts and filter by different criteria

**Integration Points:**
- **ViolationStats Data**: Receives violation statistics from the alerts system
- **Team Configuration**: Uses active PPE items from compliance data to determine what to display
- **Alert Resolution**: Integrates with alert management system for resolving violations

### ComplianceOverview Component Definition
**Source Location:** `/components/shared/ComplianceOverview.tsx`
**Purpose:** Provides comprehensive compliance metrics overview with dynamic PPE item cards

**Definition:** A dashboard section that displays overall compliance percentages and individual PPE item compliance rates, dynamically generating cards based on the team's active PPE configuration.

**Key Capabilities:**
- **Dynamic Card Generation**: Creates compliance cards automatically based on team's configured PPE items
- **Overall Compliance Metrics**: Shows team's aggregate compliance performance
- **Individual PPE Tracking**: Displays separate compliance rates for each configured PPE type
- **Date-Sensitive Data**: Provides compliance metrics for specific date selections
- **Responsive Layout**: Automatically adjusts grid layout based on the number of PPE items

**Layout Intelligence:**
- **Grid Calculation**: Determines optimal column distribution for balanced card display
- **Card Count Adaptation**: Adjusts layout based on the number of active PPE items
- **Responsive Behavior**: Maintains proper spacing and alignment across different screen sizes

**Data Integration:**
- **Compliance Data Source**: Integrates with team compliance data hooks
- **Count Aggregation**: Combines compliance percentages with total compliance counts
- **Team Context**: Uses team-specific PPE configuration to determine which metrics to display

---

## Page 8: Utilities & Helper Definitions

### PPE-Specific Pattern Definitions

#### Team PPE Configuration Pattern
**Purpose:** Defines how teams configure and manage their specific PPE requirements

**Pattern Definition:** Teams have customizable sets of PPE items that determine which safety equipment is tracked and monitored. This configuration drives the dynamic display of compliance metrics and violation indicators throughout the application.

**Key Concepts:**
- **Active PPE Items**: The specific set of PPE types that a team has enabled for monitoring
- **Dynamic UI Adaptation**: User interface elements automatically adjust to show only relevant PPE items
- **Compliance Scope**: Only PPE items in the team's active configuration are included in compliance calculations

#### PPE Icon Mapping System
**Purpose:** Provides consistent visual representation for different PPE types across the application

**System Definition:** A standardized mapping between PPE item names and their corresponding visual icons, ensuring consistent iconography throughout the user interface.

**Usage Guidelines:**
- **Standardization**: All components use the same icon mapping for consistency
- **Fallback Handling**: Provides default icons for unmapped PPE types
- **Visual Consistency**: Maintains uniform icon sizing and styling across components

#### Violation Statistics Pattern
**Purpose:** Defines how PPE violation data is structured and displayed

**Pattern Definition:** A systematic approach to collecting, filtering, and displaying violation counts that respects team-specific PPE configurations and provides meaningful insights into safety compliance.

**Key Principles:**
- **Team-Specific Filtering**: Only displays violations for PPE items configured for the team
- **Top Violation Display**: Shows the most common violations to highlight priority areas
- **Missing Indicator Pattern**: Uses consistent "Missing:" labeling for violation displays
- **Real-Time Data Flow**: Ensures violation statistics update automatically with new data

### Team-Aware Component Pattern Definition

#### Purpose
Defines the standard approach for creating components that adapt their behavior and display based on team-specific configurations and tenant types.

#### Core Principles
- **Team Context Awareness**: Components must consider the specific team's configuration when determining what to display
- **Dynamic Rendering Logic**: User interface elements should adapt based on the team's active features and settings
- **Consistent Labeling Standards**: Use standardized text and labeling patterns across team-aware components
- **Configuration-Driven Display**: Show only features and data relevant to the team's specific setup

#### Implementation Guidelines
- **Zero State Handling**: Always display team-configured items, even when counts are zero, to maintain user awareness
- **Real-Time Adaptation**: Components should respond to changes in team configuration without requiring page refresh
- **Fallback Behaviors**: Provide appropriate defaults when team-specific data is unavailable
- **Performance Considerations**: Optimize rendering for teams with large numbers of configured items

#### Integration Standards
- **Data Source Consistency**: Always use centralized data sources for team configuration
- **State Management**: Maintain consistency between different components showing team-specific data
- **Error Handling**: Gracefully handle cases where team configuration data is incomplete or unavailable
- **Accessibility**: Ensure team-aware components maintain accessibility standards regardless of configuration size
  description="Delete this device?"
  isDeleting={isDeleting}
  variant="popover"
  anchorRect={anchorRect}
  backdrop="transparent"
/>
```

#### Implementation Pattern
```typescript
// Standard deletion handler pattern
const handleDeleteItem = (item: Zone, event?: React.MouseEvent) => {
  setItemToDelete(item);
  
  // Extract anchor rect for popover positioning
  if (event) {
    const rect = event.currentTarget.getBoundingClientRect();
    setAnchorRect(rect);
  }
  
  setShowDeleteModal(true);
};

const handleConfirmDelete = async () => {
  try {
    setIsDeleting(true);
    // API deletion
    await deleteAPI(itemToDelete.id);
    
    // Cache refresh using SWR mutate
    await mutateData();
    
    // Cleanup
    setShowDeleteModal(false);
    setItemToDelete(null);
    setAnchorRect(null);
  } finally {
    setIsDeleting(false);
  }
};
```

### Empty State Pattern
**Files:** `/components/devices/Devices.tsx`, `/components/zones/ZonesTable.tsx`

#### Overview
Consistent empty state implementation that maintains functionality while providing beautiful, informative displays when no data is available.

#### Key Features
- **Preserved Functionality**: Table headers and filters remain accessible in empty state
- **Contextual Messaging**: Different messages based on filter state vs. no data at all
- **Action Guidance**: Clear next steps with prominent action buttons
- **Visual Hierarchy**: Professional icon-based design with proper spacing

#### Implementation Pattern
```typescript
{devices.length === 0 ? (
  <div className="bg-white dark:bg-surfaceColor rounded-[20px] border border-borderColor overflow-hidden">
    {/* Keep the table header with dropdown even when no devices */}
    <div className="relative flex flex-col sm:flex-row justify-between items-center p-4 bg-white dark:bg-backgroundColor overflow-visible z-[9999]">
      <div className="mb-2 sm:mb-0 text-center sm:text-left">
        <h2 className="text-md text-headerColor font-normal">
          {getFilterDisplayText()}
        </h2>
      </div>
      <div className="relative z-10">{tableDropDown}</div>
    </div>
    
    {/* Beautiful empty state */}
    <div className="flex flex-col items-center justify-center py-16 px-8">
      {/* Icon, title, description, and action buttons */}
    </div>
  </div>
) : (
  // Regular table display
)}
```

### ZonesTable Component
**File:** `/components/zones/ZonesTable.tsx`

#### Overview
Tenant-aware table component for displaying zones with conditional columns and features based on tenant type.

#### Tenant-Specific Features

##### Conditional Column Display
- **Pasture Count**: Only visible for Farm tenant type
- **Dynamic Columns**: Table columns adjust based on tenant type
- **Responsive Layout**: Maintains proper table structure regardless of column count

##### Implementation Pattern
```typescript
// Check tenant type
const isFarmTenant = tenantType === 'Farm';

// Build columns conditionally
const tableColumns = [
  'Zone Name',
  'Description',
  `${getLocationTypeName()} Name`,
  'Device Count',
  ...(isFarmTenant ? ['Pasture Count'] : []), // Conditional column
  'Actions',
];

// Build table cells conditionally
const cells = [
  // ...standard cells...
];

// Add pasture count cell only for Farm tenants
if (isFarmTenant) {
  cells.push({
    wrap: false,
    text: String(pastureCount),
  });
}
```

##### Props
- **tenantType?**: string | null - Determines which features/columns to show
- **zones**: Zone[] - Array of zones using centralized interface
- **allPastures**: any[] - Pasture data for Farm tenants
- **showDeleteAction?**: boolean - Controls delete button visibility

#### Zone Interface Properties
- **locationName**: Display name of the zone's location
- **deviceCount**: Number of devices associated with the zone
- **pastures**: Array of pastures (Farm tenant only)

### Table Components Architecture
**Files:** `/components/shared/table/`

#### Overview
Flexible table system with support for dynamic actions, conditional rendering, and smooth animations.

#### Key Features
- **Action Conditions**: Dynamic showing/hiding of action buttons based on permissions
- **Smooth Animations**: Framer Motion integration for row removal animations
- **Conditional Rendering**: Table cells and actions can be conditionally displayed
- **Type Safety**: Proper TypeScript interfaces for all table components

#### Dynamic Action Buttons
```typescript
// Table supports dynamic action conditions
<Table
  actionConditions={{
    'Delete Device': shouldShowDeleteAction,
    'Edit Device': canEdit
  }}
  // ...other props
/>
```

#### TableBodyCell Interface
```typescript
export interface TableBodyCell {
  wrap?: boolean;
  text?: string;
  minWidth?: number;
  element?: React.JSX.Element;
  buttons?: Array<{
    text: string;
    color?: string;
    onClick: () => void;
  }>;
  badge?: {
    text: string;
    color: string;
  };
  actions?: Array<{
    text: string;
    icon: React.JSX.Element;
    onClick: (event?: React.MouseEvent) => void;
    destructive?: boolean;
    condition?: boolean; // Conditional rendering
  }>;
}
```

---

## Page 8: Utilities & Helpers

### Data Type Standards

#### Zone Data Management
- **Single Source of Truth**: `Zone` interface in `services/zoneService.ts`
- **Type Safety**: TypeScript ensures consistent zone structure
- **Import Pattern**: `import { Zone } from 'services/zoneService'`

#### Interface Evolution
- **Centralized Updates**: Changes to Zone interface propagate automatically
- **Backward Compatibility**: Legacy interfaces marked as deprecated
- **Migration Strategy**: Gradual replacement of local interfaces

### PPE-Specific Patterns

#### Team PPE Configuration
- **Active PPE Items**: Teams have configurable PPE item sets
- **Dynamic UI**: Components adapt based on team's PPE configuration
- **Compliance Tracking**: Only track compliance for team's active PPE items

#### PPE Icon Mapping
```typescript
const PPE_ICONS: Record<string, React.ReactNode> = {
  'Hard Hat': <FaHelmetSafety className="h-4 w-[1rem]" />,
  'Vest': <FaShirt className="h-4 w-[1rem]" />,
  'Gloves': <FaHand className="h-4 w-[1rem]" />,
  'Respiratory Mask': <FaHeadSideMask className="h-4 w-[1rem]" />,
  'Ear Protection': <FaEarListen className="h-4 w-[1rem]" />,
  'Steel-toe Boots': <FaBootstrap className="h-4 w-[1rem]" />,
  'Safety Glasses': <FaGlasses className="h-4 w-[1rem]" />,
};
```

#### Violation Statistics Pattern
- **Team-Specific Filtering**: Only show violations for team's PPE items
- **Top Violations**: Display most common violations (top 3)
- **Missing Indicators**: Use "Missing:" prefix for violation displays
- **Dynamic Counts**: Real-time violation count updates

### Team-Aware Component Pattern

#### PPE Component Props
```typescript
interface PPEComponentProps {
  teamSlug: string; // Required for team-specific data
  violationStats?: ViolationStats; // Team's violation statistics
  // ...other props
}

const PPEComponent: React.FC<PPEComponentProps> = ({
  teamSlug,
  violationStats = {},
  // ...other props
}) => {
  // Filter and display only team's PPE items
  const teamPPEItems = useMemo(() => {
    // Logic to filter PPE items based on team configuration
    return Object.entries(violationStats)
      .filter(([item, count]) => isTeamPPEItem(item, teamSlug))
      .map(([item, count]) => ({ item, count }));
  }, [violationStats, teamSlug]);
  
  return (
    <div>
      <div className="text-sm font-medium text-headerColor">
        Missing:
      </div>
      {/* Display only team's PPE items */}
    </div>
  );
};
```

#### Best Practices
- **Team Context**: Always consider team-specific configuration
- **Dynamic Rendering**: Adapt UI based on team's PPE setup
- **Consistent Labeling**: Use "Missing:" prefix for violation indicators
- **Icon Consistency**: Use standardized PPE icons across components
- **Real-time Updates**: Ensure violation statistics update in real-time
- **Zero State Handling**: Always show team PPE items, even with 0 violations
