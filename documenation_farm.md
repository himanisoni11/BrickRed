# SaaS Farm Application Documentation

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

### *Application Domain Overview*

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

### *Technology Stack Overview*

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