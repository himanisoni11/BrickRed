# @saas-monorepo/api

API utilities package for Next.js API routes. Provides error handling, validation, response formatting, and middleware helpers following enterprise best practices.

## Features

✅ **Error Handling** - Custom ApiError class with HTTP status codes  
✅ **Validation** - Zod-based request validation with detailed error messages  
✅ **Response Helpers** - Standardized success and paginated responses  
✅ **Middleware** - HTTP method guards and error catching  
✅ **Type Safety** - Full TypeScript support with type definitions  

## Installation

This package is part of the monorepo and installed via workspace dependencies:

```json
{
  "dependencies": {
    "@saas-monorepo/api": "workspace:*"
  }
}
```

## Usage

### 1. Basic API Route with Error Handling

```typescript
import {
  withErrorHandling,
  methodGuard,
  successResponse,
  ApiError,
  ErrorCode
} from '@saas-monorepo/api';

const handler = withErrorHandling(async (req, res) => {
  methodGuard(req, ['GET', 'POST']);
  
  if (req.method === 'GET') {
    const data = await getData();
    return successResponse(res, data);
  }
  
  if (req.method === 'POST') {
    const created = await createData(req.body);
    return successResponse(res, created, 201);
  }
});

export default handler;
```

### 2. Request Validation with Zod

```typescript
import { z } from 'zod';
import {
  withErrorHandling,
  ensurePOST,
  validateRequest,
  successResponse
} from '@saas-monorepo/api';

const createTeamSchema = z.object({
  name: z.string().min(1).max(100),
  slug: z.string().min(1).max(50),
  email: z.string().email(),
});

const handler = withErrorHandling(async (req, res) => {
  ensurePOST(req);
  
  // Validates and types the request body
  const data = validateRequest(req.body, createTeamSchema);
  // data is now typed as { name: string; slug: string; email: string }
  
  const team = await createTeam(data);
  return successResponse(res, team, 201);
});

export default handler;
```

### 3. Paginated Responses

```typescript
import {
  withErrorHandling,
  ensureGET,
  validateQuery,
  paginationSchema,
  paginatedResponse
} from '@saas-monorepo/api';

const handler = withErrorHandling(async (req, res) => {
  ensureGET(req);
  
  // Validate pagination params from query
  const { page, pageSize } = validateQuery(req.query, paginationSchema);
  
  const teams = await getTeams(page, pageSize);
  const total = await countTeams();
  
  return paginatedResponse(res, teams, page, pageSize, total);
});

export default handler;
```

### 4. Custom Error Handling

```typescript
import {
  withErrorHandling,
  ApiError,
  ErrorCode,
  successResponse
} from '@saas-monorepo/api';

const handler = withErrorHandling(async (req, res) => {
  const team = await getTeam(req.query.id);
  
  if (!team) {
    throw new ApiError(ErrorCode.NOT_FOUND, 'Team not found');
  }
  
  if (!canAccessTeam(user, team)) {
    throw new ApiError(
      ErrorCode.FORBIDDEN,
      'You do not have access to this team',
      { teamId: team.id }
    );
  }
  
  return successResponse(res, team);
});

export default handler;
```

### 5. Manual Error Handling (without wrapper)

```typescript
import {
  methodGuard,
  successResponse,
  sendErrorResponse,
  ApiError
} from '@saas-monorepo/api';

export default async function handler(req, res) {
  try {
    methodGuard(req, ['GET']);
    const data = await getData();
    return successResponse(res, data);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}
```

## API Reference

### Error Handling

#### `ApiError`
```typescript
class ApiError extends Error {
  constructor(statusCode: number, message: string, details?: Record<string, any>)
}

// Usage
throw new ApiError(404, 'Resource not found');
throw new ApiError(400, 'Validation failed', { field: 'email' });
```

#### `ErrorCode`
```typescript
const ErrorCode = {
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  // ... more codes
}
```

#### `sendErrorResponse(res, error)`
Send formatted error response

#### `formatError(error)`
Format error to standard JSON structure

---

### Validation

#### `validateRequest<T>(data, schema)`
Validate request body with Zod schema

```typescript
const schema = z.object({ name: z.string() });
const validated = validateRequest(req.body, schema);
// Returns typed data or throws ApiError with validation details
```

#### `validateQuery<T>(query, schema)`
Validate query parameters

```typescript
const schema = z.object({ page: z.coerce.number() });
const params = validateQuery(req.query, schema);
```

#### `paginationSchema`
Pre-built Zod schema for pagination

```typescript
// { page: number (default 1), pageSize: number (default 20, max 100) }
const params = validateQuery(req.query, paginationSchema);
```

---

### Response Helpers

#### `successResponse(res, data, statusCode?)`
Send success response

```typescript
successResponse(res, { id: '123', name: 'Team' });
successResponse(res, created, 201);
```

#### `paginatedResponse(res, data, page, pageSize, totalCount)`
Send paginated response

```typescript
paginatedResponse(res, teams, 1, 20, 100);
// Returns: { data: [...], pagination: { page, pageSize, totalCount, totalPages } }
```

#### `emptyResponse(res, statusCode?)`
Send empty response (for DELETE, etc.)

```typescript
emptyResponse(res);        // 204 No Content
emptyResponse(res, 200);   // 200 OK (empty)
```

---

### Middleware

#### `methodGuard(req, allowedMethods)`
Ensure request method is allowed

```typescript
methodGuard(req, ['GET', 'POST']);
// Throws ApiError 405 if method not allowed
```

#### Convenience Guards
```typescript
ensureGET(req);        // Only allow GET
ensurePOST(req);       // Only allow POST
ensureUpdate(req);     // Only allow PUT or PATCH
ensureDELETE(req);     // Only allow DELETE
```

#### `withErrorHandling(handler)`
Wrap handler with automatic error catching

```typescript
const handler = withErrorHandling(async (req, res) => {
  // Errors are automatically caught and formatted
  throw new ApiError(404, 'Not found');
});
```

---

### Types

```typescript
import type {
  SuccessResponse,
  PaginatedResponse,
  ErrorResponse,
  PaginationParams,
  PaginationMeta,
  ApiHandler,
  HttpMethod,
} from '@saas-monorepo/api';
```

## Package Structure

```
packages/api/src/
├── errors/
│   ├── ApiError.ts          # Custom error class
│   ├── errorHandler.ts      # Error formatting
│   └── index.ts
├── validation/
│   └── index.ts             # Zod validation helpers
├── responses/
│   └── index.ts             # Response formatters
├── middleware/
│   ├── methodGuard.ts       # HTTP method validation
│   ├── errorCatcher.ts      # Error handling wrapper
│   └── index.ts
├── types/
│   └── index.ts             # TypeScript types
└── index.ts                 # Main entry point
```

## Best Practices

### 1. Always Use Error Handling
```typescript
// ✅ Good - automatic error handling
const handler = withErrorHandling(async (req, res) => { ... });

// ✅ Also good - manual try-catch
export default async function handler(req, res) {
  try { ... } catch (error) { return sendErrorResponse(res, error); }
}
```

### 2. Validate All Inputs
```typescript
// ✅ Good - validate before processing
const data = validateRequest(req.body, schema);

// ❌ Bad - trust user input
const data = req.body;
```

### 3. Use Appropriate Status Codes
```typescript
// ✅ Good
successResponse(res, created, 201);  // Created
emptyResponse(res, 204);              // No Content
throw new ApiError(404, 'Not found');

// ❌ Bad - generic 200 for everything
res.json(data);
```

### 4. Provide Detailed Errors
```typescript
// ✅ Good - helpful error message
throw new ApiError(400, 'Invalid email format', { email: user.email });

// ❌ Bad - generic error
throw new Error('Bad request');
```

## License

MIT
