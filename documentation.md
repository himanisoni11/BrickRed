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

## Page 7: Frontend Components

### DeleteModal Component
**File:** `/components/shared/DeleteModal.tsx`

#### Overview
Reusable modal component for confirming delete operations across the application. Supports both simple confirmation and typed confirmation modes for enhanced safety.

#### Props
- **isOpen**: boolean - Controls modal visibility
- **onClose**: () => void - Handler for closing modal
- **onConfirm**: () => void - Handler for confirming deletion
- **title**: string - Modal title text
- **description**: string - Description of what will be deleted
- **resourceName?**: string - Name of resource being deleted (for typed confirmation)
- **isDeleting?**: boolean - Loading state during deletion
- **confirmText?**: string - Custom text for confirm button (default: "Delete")
- **allowTypedConfirmation?**: boolean - Enable typed confirmation feature

#### Features
- **Simple Mode**: Default confirmation with button click
- **Typed Mode**: Requires typing exact resource name (when enabled)
- **Toggle Switch**: Users can switch between modes
- **Real-time Validation**: Validates typed input matches resource name
- **Loading States**: Disabled buttons during deletion
- **Responsive Design**: Works on mobile and desktop
- **Dark Mode Support**: Proper theming for dark/light modes

#### Usage Examples
```typescript
// Simple delete confirmation
<DeleteModal
  isOpen={showModal}
  onClose={() => setShowModal(false)}
  onConfirm={handleDelete}
  title="Delete Item"
  description="Are you sure you want to delete this item?"
  isDeleting={isDeleting}
/>

// With typed confirmation enabled
<DeleteModal
  isOpen={showModal}
  onClose={() => setShowModal(false)}
  onConfirm={handleDelete}
  title="Delete Zone"
  description="Are you sure you want to delete this zone?"
  resourceName={zone.name}
  isDeleting={isDeleting}
  allowTypedConfirmation={true}
/>
```

#### State Management
- **Internal State**: Manages typed confirmation text and mode
- **Reset on Close**: Clears internal state when modal closes
- **Validation Logic**: Button disabled when typed text doesn't match

---

### Zone Management Pages

#### Zones Index Page
**File:** `/pages/teams/[slug]/zones/index.tsx`

##### Hook Usage
- **useAllLocationZones(teamSlug)** - Fetches all zones for team
- **useLocations(teamSlug)** - Fetches team locations
- **useTenantAccess()** - Manages tenant-specific features

##### Zone Deletion System

###### DeleteModal Integration
- **Component**: Uses shared `DeleteModal` component
- **Configuration**: Enables typed confirmation with `allowTypedConfirmation={true}`
- **Resource Name**: Passes zone name for typed validation
- **Simple State**: Minimal state management (`showDeleteModal`, `zoneToDelete`)

###### Deletion Flow
```
handleDeleteZone(zone) → setZoneToDelete(zone) → showDeleteModal(true) → 
DeleteModal → handleConfirmDelete() → API call → router.reload()
```

###### Benefits of Reusable Component
- **Consistency**: Same deletion UX across all pages
- **Maintainability**: Single component to update for improvements
- **Flexibility**: Configurable for different use cases
- **Testing**: Centralized component easier to test

#### Zone View Page
**File:** `/pages/teams/[slug]/zones/[id]/view.tsx`

##### DeleteModal Configuration
- **Simple Mode**: Uses `allowTypedConfirmation={false}` for quick deletion
- **Consistent UX**: Same modal appearance but simpler interaction
- **Redirect**: Returns to zones list after successful deletion

---

## Page 8: Utilities & Helpers

### Reusable UI Components

#### DeleteModal Benefits
- **Reusability**: Can be used across any page requiring delete confirmation
- **Configurability**: Simple or typed confirmation based on needs
- **Accessibility**: Proper focus management and keyboard navigation
- **Consistency**: Uniform delete experience across application
- **Safety**: Optional typed confirmation prevents accidental deletions

#### Implementation Pattern
```typescript
// Page-level state
const [showDeleteModal, setShowDeleteModal] = useState(false);
const [itemToDelete, setItemToDelete] = useState<Item | null>(null);
const [isDeleting, setIsDeleting] = useState(false);

// Delete handlers
const handleDeleteClick = (item: Item) => {
  setItemToDelete(item);
  setShowDeleteModal(true);
};

const handleConfirmDelete = async () => {
  // API call logic
  setIsDeleting(true);
  // ... deletion logic
  setIsDeleting(false);
  setShowDeleteModal(false);
};

// Modal usage
<DeleteModal
  isOpen={showDeleteModal}
  onClose={() => setShowDeleteModal(false)}
  onConfirm={handleConfirmDelete}
  title="Delete Item"
  description={`Delete "${itemToDelete?.name}"?`}
  resourceName={itemToDelete?.name}
  isDeleting={isDeleting}
  allowTypedConfirmation={true}
/>
```

#### Component Architecture
- **Single Responsibility**: Only handles delete confirmation UI
- **Props Interface**: Clear and typed interface for all configurations
- **Internal State**: Manages own typed confirmation state
- **Event Handling**: Delegates actual deletion to parent component
- **Styling**: Uses application design system classes

---
