# Enterprise SaaS Monorepo

## 🏗️ Architecture Overview

This is an enterprise-grade Turborepo monorepo restructuring of the multi-tenant SaaS platform, enabling independent deployment of PPE and Farm applications to separate Azure Web Apps.

## 📁 Project Structure

```
saas-monorepo/
├── apps/
│   ├── ppe/          # PPE Safety Application
│   └── farm/         # Farm Management Application
├── packages/
│   ├── ui/           # Shared Design System Components
│   ├── core/         # Shared Business Logic & Utilities
│   ├── auth/         # Authentication Utilities
│   ├── database/     # Prisma Client & Schemas
│   └── config/       # Shared Configurations
├── azure-pipelines/  # Azure DevOps CI/CD Pipelines
└── scripts/          # Utility Scripts
```

## 🚀 Key Features

- **Turborepo Mono repo**: Intelligent build caching and parallel execution
- **Independent Deployments**: PPE and Farm apps deploy separately to Azure Web Apps
- **Schema-per-Tenant**: PostgreSQL with separate schemas (ppe_schema, farm_schema, shared_schema)
- **Isolated Authentication**: Separate login sessions per tenant type
- **Blue-Green Deployment**: Zero-downtime deployments via Azure slot swaps
- **Shared Code**: Common components, hooks, and utilities in packages

## 🛠️ Tech Stack

- **Framework**: Next.js 15
- **Build Tool**: Turborepo + PNPM Workspaces
- **Database**: PostgreSQL with Prisma ORM
- **Auth**: NextAuth with isolated sessions
- **Deployment**: Azure App Service (Linux)
- **CI/CD**: Azure DevOps Pipelines

## 📦 Package Structure

### @saas-monorepo/ui
Shared design system components used across both applications.

### @saas-monorepo/core
Shared business logic, utilities, hooks, and TypeScript types.

### @saas-monorepo/auth
Authentication utilities including password hashing and validators.

### @saas-monorepo/database
Prisma client with multi-schema support for PPE, Farm, and shared data.

## 🏃 Getting Started

### Prerequisites
- Node.js 18+
- PNPM 8+
- PostgreSQL 14+

### Installation
```bash
pnpm install
```

### Development
```bash
# Run all apps in parallel
pnpm dev

# Run specific app
pnpm --filter @saas-monorepo/app-ppe dev
pnpm --filter @saas-monorepo/app-farm dev
```

### Build
```bash
# Build all packages and apps
pnpm build

# Build specific app
pnpm --filter @saas-monorepo/app-ppe build
```

## 🔄 Migration Status

✅ Phase 1: Monorepo Setup
- [x] Turborepo configuration
- [x] PNPM workspace setup
- [x] Package structure (ui, core, auth, database)
- [x] TypeScript configurations
- [x] Build tooling (tsup)

🚧 Phase 2: Shared Code Extraction (In Progress)
- [ ] Move common components to packages/ui
- [ ] Extract business logic to packages/core
- [ ] Setup multi-schema Prisma

⏳ Phase 3: Create Applications
- [ ] Build app-ppe structure
- [ ] Build app-farm structure
- [ ] Migrate tenant-specific code

⏳ Phase 4: Azure Deployment
- [ ] Configure Azure resources
- [ ] Setup CI/CD pipelines
- [ ] Blue-green deployment configuration

## 📚 Documentation

- [Implementation Plan](/.gemini/antigravity/brain/2ebca088-95d0-40ca-8256-75ca0ecfa351/implementation_plan.md)
- [Task Breakdown](/.gemini/antigravity/brain/2ebca088-95d0-40ca-8256-75ca0ecfa351/task.md)

## 🤝 Contributing

This is a major refactoring project. Please coordinate with the development team before making changes.

## 📄 License

Proprietary - BrickRed Systems
