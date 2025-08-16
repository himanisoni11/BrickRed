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
- **Date Range Analysis**: Supports both single date and date range filtering for compliance data analysis
- **Team-Specific Configuration**: Adapts to show only PPE items configured for the specific team
- **Integrated Analytics**: Combines compliance metrics, violation analysis, and system status

**Date Range Features:**
- **Dual Mode Support**: Toggle between single date and date range selection
- **Dynamic Initialization**: Always starts with single date mode and today's date
- **Consistent Date Handling**: Proper date range filtering across all dashboard components
- **API Integration**: Seamless date parameter passing to backend APIs

**Usage Pattern:** Used as the primary interface for teams with PPE tenant type to monitor safety compliance across their locations and zones.

**Integration Dependencies:**
- **ComplianceData Hook**: Fetches team-specific compliance metrics with date filtering
- **Alerts System**: Displays and manages real-time violation alerts
- **Theme System**: Applies team-specific branding and colors
- **Trends API**: Provides violation trend data with date range support

### Calendar Component Definition
**Source Location:** `/components/shared/calendar.tsx`
**Purpose:** Unified date and date range selector with range mode toggle functionality

**Definition:** A flexible calendar component that supports both single date selection and date range selection with seamless mode switching.

**Key Capabilities:**
- **Mode Toggle**: Switch between single date and date range selection
- **Range Selection**: Interactive date range picking with visual feedback
- **Consistent Initialization**: Always starts in single date mode with today's date
- **Visual Indicators**: Clear range highlighting and selection feedback
- **Responsive Design**: Adapts to different screen sizes and contexts

**Implementation Pattern:**
```typescript
interface CalendarProps {
  selectedDate?: Date;
  selectedDateRange?: DateRange;
  onDateChange?: (date: Date) => void;
  onDateRangeChange?: (dateRange: DateRange) => void;
  formatDateForDisplay: (date: Date | DateRange) => string;
  enableRangeSelection?: boolean; // Toggle for range functionality
}
```

**Behavioral Standards:**
- **Default State**: Single date mode with current date selected
- **Mode Persistence**: Maintains selected mode during user session
- **Range Validation**: Ensures valid start and end date combinations
- **Display Consistency**: Uniform date formatting across all contexts

### ViolationAnalysis Component Definition
**Source Location:** `/components/teamDashboard/ppe/ViolationAnalysis.tsx`
**Purpose:** Advanced violation trend visualization with date range support and team-specific PPE tracking

**Definition:** A sophisticated analytics component that displays violation trends over time with support for both single date and date range analysis, automatically adapting to team's configured PPE items.

**Enhanced Capabilities:**
- **Date Range Analytics**: Comprehensive trend analysis across specified date ranges
- **Dynamic PPE Mapping**: Automatically displays only team's active PPE items with proper color coding
- **Consistent Visual Identity**: PPE badges and chart lines use matching colors from centralized constants
- **Intelligent Period Selection**: Auto-determines weekly vs monthly periods based on date range size
- **Meaningful Labels**: Shows actual date ranges instead of generic week numbers

**Color Consistency Pattern:**
```typescript
// Badge and line colors synchronized
const lineColor = PPE_LINE_COLORS[originalPPEName] || '#2563eb';
// Badge background matches line color with opacity
backgroundColor: lineColor + '20', // 20% opacity
color: lineColor // Icon color matches line
```

**API Integration Standards:**
- **Date Range Parameters**: Supports both `date` and `startDate`/`endDate` parameters
- **Trend Period Logic**: Auto-selects appropriate time granularity based on range size
- **Data Filtering**: Server-side filtering ensures only relevant data is returned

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
**Purpose:** Provides comprehensive compliance metrics overview with dynamic PPE item cards and date range support

**Definition:** A dashboard section that displays overall compliance percentages and individual PPE item compliance rates, dynamically generating cards based on the team's active PPE configuration with full date range filtering support.

**Enhanced Capabilities:**
- **Dynamic Card Generation**: Creates compliance cards automatically based on team's configured PPE items
- **Date Range Metrics**: Provides compliance metrics for both single dates and date ranges
- **Individual PPE Tracking**: Displays separate compliance rates for each configured PPE type
- **Responsive Layout**: Automatically adjusts grid layout based on the number of PPE items
- **Real-Time Data**: Integrates with date-aware compliance data hooks

**Layout Intelligence:**
- **Grid Calculation**: Determines optimal column distribution for balanced card display
- **Card Count Adaptation**: Adjusts layout based on the number of active PPE items
- **Responsive Behavior**: Maintains proper spacing and alignment across different screen sizes

**Data Integration:**
- **Date-Aware API**: Supports both single date and date range parameters
- **Count Aggregation**: Combines compliance percentages with total compliance counts
- **Team Context**: Uses team-specific PPE configuration to determine which metrics to display

---

## Page 8: Utilities & Helper Definitions

### PPE Constants and Color Management
**Source Location:** `/constants/ppe.ts`
**Purpose:** Centralized PPE configuration including colors, icons, and database field mappings

**Definition:** A comprehensive constants file that maintains consistency across all PPE-related UI components and API integrations.

**Key Constants:**
- **PPE_COLORS**: Badge background and text colors for each PPE type
- **PPE_LINE_COLORS**: Chart line colors matching the visual identity
- **PPE_COMPLIANCE_MAP**: Database field mappings for API queries
- **PPE_ICONS**: Standardized icon mappings (referenced, not defined in constants)

**Color Consistency Standards:**
```typescript
// Synchronized color usage across components
const colorConfig = PPE_COLORS[ppeItemName];
const lineColor = PPE_LINE_COLORS[ppeItemName];

// Badge styling matches chart colors
style={{
  backgroundColor: lineColor + '20', // 20% opacity
  color: lineColor // Full opacity for icons/text
}}
```

### Date Range API Pattern
**Purpose:** Standardized approach for handling date parameters in API endpoints

**Implementation Pattern:**
```typescript
// API parameter handling
const dateParam = req.query.date as string;
const startDateParam = req.query.startDate as string;
const endDateParam = req.query.endDate as string;

if (startDateParam && endDateParam) {
  // Date range mode
  dateFilter = {
    timestamp: {
      gte: new Date(startDate.setHours(0, 0, 0, 0)),
      lte: new Date(endDate.setHours(23, 59, 59, 999)),
    }
  };
} else if (dateParam) {
  // Single date mode
  dateFilter = {
    timestamp: {
      gte: new Date(filterDate.setHours(0, 0, 0, 0)),
      lt: new Date(filterDate.setHours(23, 59, 59, 999)),
    }
  };
}
```

**Backward Compatibility:**
- **Dual Parameter Support**: APIs accept both legacy single date and new date range parameters
- **Graceful Fallbacks**: Proper handling when date parameters are missing
- **Consistent Time Boundaries**: Standardized hour setting for date range boundaries

### Trends API Pattern Definition
**Source Location:** `/pages/api/teams/[slug]/trends.ts`
**Purpose:** Intelligent trend data generation with consistent date range handling

**Key Features:**
- **Consistent Week Boundaries**: 7-day periods starting from range start date
- **Meaningful Labels**: Descriptive date range labels instead of generic week numbers
- **Period Auto-Selection**: Chooses weekly vs monthly based on date range size
- **Team PPE Filtering**: Returns only data for team's configured PPE items

**Label Generation Logic:**
```typescript
// Consistent 7-day periods
periods = Array.from({ length: weekCount }, (_, index) => {
  const weekStart = new Date(rangeStart);
  weekStart.setDate(weekStart.getDate() + (index * 7));
  
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  
  // Smart labeling based on month boundaries
  if (clampedStart.getMonth() === clampedEnd.getMonth()) {
    label = `${format(clampedStart, 'MMM d')}-${format(clampedEnd, 'd')}`;
  } else {
    label = `${format(clampedStart, 'MMM d')} - ${format(clampedEnd, 'MMM d')}`;
  }
});
```

### Team-Aware Component Pattern Definition

#### Enhanced PPE Component Standards
**Purpose:** Defines advanced patterns for PPE components that adapt to team configuration and date ranges

**Core Principles:**
- **Team Context Awareness**: Components must consider the specific team's PPE configuration
- **Date Range Integration**: All components support both single date and date range analysis
- **Color Consistency**: PPE indicators must use consistent colors from centralized constants
- **Real-Time Adaptation**: Components respond to configuration and date changes

**Implementation Standards:**
```typescript
interface PPEComponentProps {
  teamSlug?: string;
  selectedDate?: Date;
  selectedDateRange?: DateRange;
  trendFilter?: string;
}

// Color mapping pattern
const ppeNameMap: Record<string, string> = {
  'hardhat': 'hard hat',
  'safetyvest': 'safety vest',
  'safetygloves': 'safety gloves',
  // ... other mappings
};

const originalPPEName = ppeNameMap[normalizedItem] || item.toLowerCase();
const lineColor = PPE_LINE_COLORS[originalPPEName] || fallbackColor;
```

**Data Consistency Requirements:**
- **API Key Normalization**: Handle cleaned API keys and map back to original PPE names
- **Fallback Handling**: Provide defaults for unmapped PPE items
- **Visual Harmony**: Ensure badges and chart elements use matching colors
- **Performance Optimization**: Minimize re-renders when switching between date modes

#### Date Range Component Pattern
**Purpose:** Standard implementation for components that support date range functionality

**Integration Guidelines:**
- **Mode Detection**: Components detect whether they're in single date or range mode
- **Parameter Passing**: Proper handling of date vs dateRange parameters
- **Loading States**: Appropriate loading indicators during date range changes
- **Empty States**: Meaningful messages when no data exists for selected ranges

**Hooks Integration:**
```typescript
// Standard date range hook usage
const { data: trendData, isLoading } = useTrends(
  teamSlug,
  period,
  selectedDateRange ? undefined : selectedDate, // Conditional parameter
  selectedDateRange // Range parameter
);
```

### PPE Icon and Color Mapping System
**Purpose:** Provides consistent visual representation with synchronized colors

**Enhanced System Definition:**
- **Centralized Color Authority**: All colors defined in `/constants/ppe.ts`
- **Icon Consistency**: Standardized icon usage across all components
- **Color Synchronization**: Badge colors match chart line colors
- **Fallback Strategy**: Graceful degradation for unmapped PPE types

**Usage Guidelines:**
- **Primary Source**: Always use PPE_LINE_COLORS for chart elements
- **Badge Styling**: Apply line color with opacity for badge backgrounds
- **Icon Color**: Use full line color for icon elements
- **Mapping Strategy**: Support both original and cleaned PPE name formats

### Violation Statistics Enhanced Pattern
**Purpose:** Advanced violation data handling with color consistency and team awareness

**Enhanced Pattern Definition:**
- **Color-Coded Statistics**: Violation indicators use PPE-specific colors
- **Team Configuration Filtering**: Only show violations for team's active PPE items
- **Real-Time Color Updates**: Colors update automatically with configuration changes
- **Multi-Component Consistency**: Same violation data displays consistently across components

**Visual Standards:**
- **Top Violation Display**: Show most common violations with appropriate colors
- **Missing Indicator Pattern**: Use "Missing:" prefix with color-coded icons
- **Zero State Handling**: Display all team PPE items, even with zero violations
- **Interactive Elements**: Consistent hover and selection states

---

## Page 9: Configuration & Environment Definitions

### Date Range Configuration Standards

#### API Endpoint Date Parameter Standards
**Purpose:** Consistent date parameter handling across all API endpoints

**Standard Parameters:**
- **date**: Single date parameter (ISO date string)
- **startDate**: Range start date (ISO date string)  
- **endDate**: Range end date (ISO date string)

**Validation Requirements:**
- **Date Format**: ISO date string format (YYYY-MM-DD)
- **Range Validation**: End date must be after or equal to start date
- **Time Boundaries**: Consistent hour setting (start: 00:00:00, end: 23:59:59)
- **Backward Compatibility**: Support legacy single date parameters

#### Frontend Date State Management
**Purpose:** Standardized state management for date range functionality

**State Structure:**
```typescript
const [selectedDate, setSelectedDate] = useState<Date>(new Date());
const [selectedDateRange, setSelectedDateRange] = useState<DateRange | undefined>();
const [isRangeMode, setIsRangeMode] = useState<boolean>(false);
```

**Initialization Standards:**
- **Default Mode**: Always start in single date mode
- **Default Date**: Initialize with current date
- **Mode Persistence**: Maintain user's mode selection during session
- **Clear State**: Clear range when switching to single date mode

### PPE Configuration Environment

#### Team PPE Configuration Pattern
**Purpose:** Environment-agnostic team PPE setup

**Configuration Requirements:**
- **Active PPE Items**: Team-specific list of monitored PPE types
- **Color Consistency**: Use centralized color constants
- **Dynamic Updates**: Support real-time configuration changes
- **Tenant Awareness**: Respect tenant-specific PPE requirements

**Database Integration:**
- **Team PPE Relationships**: Proper foreign key relationships
- **Active Status Tracking**: Boolean flags for enabled/disabled items
- **Audit Trail**: Track configuration changes over time

---

## Page 10: Testing & Quality Assurance Definitions

### Date Range Testing Patterns

#### Component Testing Standards
**Purpose:** Comprehensive testing approach for date range functionality

**Test Coverage Requirements:**
- **Mode Switching**: Test toggle between single date and range modes
- **Date Validation**: Test invalid date range scenarios
- **API Integration**: Test proper parameter passing to backend APIs
- **Edge Cases**: Test month/year boundary conditions

**Mock Data Patterns:**
```typescript
// Standard test data structure
const mockDateRange = {
  startDate: new Date('2024-01-01'),
  endDate: new Date('2024-01-31')
};

const mockTrendData = [
  {
    week: 'Jan 1-7',
    date: '2024-01-01',
    startDate: '2024-01-01',
    endDate: '2024-01-07',
    hardhat: 5,
    safetyvest: 3
  }
];
```

### PPE Component Testing Standards

#### Team Configuration Testing
**Purpose:** Ensure PPE components work correctly with different team configurations

**Test Scenarios:**
- **Different PPE Sets**: Test components with varying numbers of active PPE items
- **Color Consistency**: Verify badge and chart colors match
- **Zero State Handling**: Test display when no violations exist
- **Dynamic Updates**: Test real-time configuration changes

#### Visual Consistency Testing
**Purpose:** Ensure consistent PPE representation across components

**Validation Points:**
- **Icon Mapping**: Verify correct icons for all PPE types
- **Color Synchronization**: Confirm badge and chart color matching
- **Layout Adaptation**: Test responsive behavior with different PPE counts
- **Accessibility**: Ensure proper contrast ratios for all color combinations

### API Testing Patterns

#### Date Range API Testing
**Purpose:** Comprehensive testing for date-aware API endpoints

**Test Categories:**
- **Parameter Validation**: Test various date parameter combinations
- **Data Filtering**: Verify correct data filtering by date ranges
- **Performance Testing**: Test response times for large date ranges
- **Error Handling**: Test invalid date parameter scenarios

**Standard Test Cases:**
```typescript
// Test single date parameter
GET /api/teams/test-team/trends?date=2024-01-15

// Test date range parameters  
GET /api/teams/test-team/trends?startDate=2024-01-01&endDate=2024-01-31

// Test backward compatibility
GET /api/teams/test-team/compliance-data?date=2024-01-15
GET /api/teams/test-team/compliance-data?startDate=2024-01-01&endDate=2024-01-31
```

#### PPE Data Testing
**Purpose:** Validate PPE-specific data handling and team configuration

**Validation Requirements:**
- **Team PPE Filtering**: Ensure only team's active PPE items are returned
- **Color Data Integrity**: Verify color constants are properly applied
- **Violation Statistics**: Test accurate violation counting and categorization
- **Real-Time Updates**: Test data refresh patterns and consistency
