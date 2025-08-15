# SaaS Application Documentation

## Table of Contents

### Page 1: Project Overview
- **Location:** `/docs/overview.md`
- Project description, features, and technology stack

### Page 2: Architecture & Design
- **Location:** `/docs/architecture.md`
- System architecture, design patterns, and data flow

### Page 3: Authentication System
- **Location:** `/docs/auth.md`
- Authentication functions, middleware, and security implementations

### Page 4: User Management
- **Location:** `/docs/users.md`
- User-related functions, models, and operations

### Page 5: Database Layer
- **Location:** `/docs/database.md`
- Database functions, schemas, and data access layer

### Page 6: API Endpoints
- **Location:** `/docs/api.md`
- REST API documentation with endpoints and responses

### Page 7: Frontend Components
- **Location:** `/docs/components.md`
- React/Frontend component documentation

### Page 8: Utilities & Helpers
- **Location:** `/docs/utils.md`
- Utility functions, helpers, and common libraries

### Page 9: Configuration & Environment
- **Location:** `/docs/config.md`
- Configuration files, environment variables, and setup

### Page 10: Testing & Quality Assurance
- **Location:** `/docs/testing.md`
- Test functions, test utilities, and QA processes

---

## Page 2: Architecture & Design

### Centralized Data Interfaces

#### Zone Interface
**File:** `/services/zoneService.ts`

**⚠️ IMPORTANT: Use this centralized Zone interface across ALL components**

```typescript
export interface Zone {
  id: string;
  name: string;
  description?: string | null;
  locationId: string;
  createdAt: string;
  updatedAt: string;
  devices?: DeviceData[];
  locationName?: string; // Location name for display
  deviceCount?: number; // Number of devices in zone
  pastures?: any[]; // Pastures for Farm tenants only
}
```

##### Usage Guidelines
- **Import**: Always import from `services/zoneService`
- **Consistency**: Do NOT create local Zone interfaces
- **Migration**: Replace any existing local Zone interfaces with this centralized one
- **Extensions**: If additional fields are needed, extend this interface rather than creating new ones
- **Tenant-specific fields**: Properties like `pastures` are only populated for relevant tenant types

##### Import Pattern
```typescript
import { Zone } from 'services/zoneService';
```

##### Files Using Zone Interface
- `/components/devices/Devices.tsx`
- `/components/zones/ZonesTable.tsx`
- `/pages/teams/[slug]/zones/index.tsx`
- `/components/teamDashboard/liveMonitoring/types.ts`
- All zone-related components and pages

##### Migration Notes
- Legacy `ZoneData` interface in `/components/teamDashboard/liveMonitoring/types.ts` is deprecated
- Use centralized `Zone` interface for all new development
- Gradually migrate existing code to use centralized interface

---

## Page 7: Frontend Components

### DeleteModal Component
**File:** `/components/shared/DeleteModal.tsx`

#### Overview
Reusable modal component for confirming delete operations across the application. Supports both modal and popover variants for different use cases.

#### Props
- **isOpen**: boolean - Controls modal visibility
- **onClose**: () => void - Handler for closing modal
- **onConfirm**: () => void - Handler for confirming deletion
- **title**: string - Modal title text
- **description**: string - Description of what will be deleted
- **resourceName?**: string - Name of resource being deleted
- **isDeleting?**: boolean - Loading state during deletion
- **confirmText?**: string - Custom text for confirm button (default: "Delete")
- **allowTypedConfirmation?**: boolean - Enable typed confirmation feature
- **variant?**: 'modal' | 'popover' - Display variant (default: 'modal')
- **anchorRect?**: DOMRect | null - Position for popover variant
- **offset?**: number - Distance from anchor for popover (default: 8)
- **backdrop?**: 'dim' | 'transparent' - Backdrop style

#### Variants

##### Modal Variant (Default)
- **Full-screen overlay** with centered modal
- **Dim backdrop** for focus
- **Traditional modal** experience
- **Keyboard navigation** (Escape to close, Enter to confirm)

##### Popover Variant
- **Positioned relative** to anchor element (delete button)
- **Compact design** for quick confirmation
- **Transparent backdrop** for less interruption
- **Circular hover effects** on action buttons
- **Auto-positioning** (above/below based on available space)

#### Usage Examples
```typescript
// Modal variant for important deletions
<DeleteModal
  isOpen={showModal}
  onClose={() => setShowModal(false)}
  onConfirm={handleDelete}
  title="Delete Zone"
  description="Are you sure you want to delete this zone?"
  resourceName={zone.name}
  isDeleting={isDeleting}
  variant="modal"
  allowTypedConfirmation={true}
/>

// Popover variant for quick actions
<DeleteModal
  isOpen={showModal}
  onClose={() => setShowModal(false)}
  onConfirm={handleDelete}
  title="Delete Device"
  description="Delete this device?"
  isDeleting={isDeleting}
  variant="popover"
  anchorRect={anchorRect}
  backdrop="transparent"
/>
```

### ZonesTable Component
**File:** `/components/zones/ZonesTable.tsx`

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
- **tenantType?**: string - Determines which features/columns to show
- **zones**: Zone[] - Array of zones using centralized interface
- **allPastures**: any[] - Pasture data for Farm tenants
- **showDeleteAction?**: boolean - Controls delete button visibility

#### Zone Interface Properties
- **locationName**: Display name of the zone's location
- **deviceCount**: Number of devices associated with the zone
- **pastures**: Array of pastures (Farm tenant only)

### Table Components Architecture

#### Dynamic Content Rendering
- **Tenant-aware**: Components adapt based on tenant type
- **Conditional Columns**: Only show relevant data columns
- **Type Safety**: All interfaces properly typed with optional properties
- **Performance**: Efficient conditional rendering without re-computation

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

### Tenant-Specific Rendering Pattern

#### Component Props Pattern
```typescript
interface ComponentProps {
  tenantType?: string; // Optional tenant type
  // ...other props
}

const Component: React.FC<ComponentProps> = ({
  tenantType,
  // ...other props
}) => {
  const isFarmTenant = tenantType === 'Farm';
  const isPPETenant = tenantType === 'PPE';
  
  // Conditional rendering logic
  return (
    <div>
      {/* Standard content */}
      {isFarmTenant && (
        // Farm-specific content
      )}
      {isPPETenant && (
        // PPE-specific content
      )}
    </div>
  );
};
```

#### Type Safety Best Practices
- **Optional Properties**: Use optional properties for tenant-specific fields
- **Type Guards**: Check property existence before use
- **Default Values**: Provide sensible defaults for missing properties
- **Centralized Interfaces**: Always use centralized type definitions

---
