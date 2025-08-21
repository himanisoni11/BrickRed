# SAAS

## External API Endpoints

### PPE Compliance API

Add PPE compliance records via external API.

**Endpoint:** `POST /api/external/addCompliance`

**Headers:**
```
Content-Type: application/json
x-api-key: your-api-key-here
```

**Request Body:**
```json
{
  "workerid": "W-0001",
  "filterid": "db8cam13_lehighhansonteh_prd|saferack_person",
  "timestamp": "2024-01-15T14:30:00Z",
  "compliances": {
    "HardHatCompliance": "Yes",
    "SafetyVestCompliance": "No",
    "SafetyGlassesCompliance": "Yes"
  },
  "event_image_perma_url": "https://example.com/image.jpg"
}
```

<details>
<summary><strong>cURL Command</strong></summary>

```bash
curl -X POST http://localhost:3000/api/external/addCompliance \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key-here" \
  -d '{
    "workerid": "W-0001",
    "filterid": "db8cam13_lehighhansonteh_prd|saferack_person",
    "timestamp": "2024-01-15T14:30:00Z",
    "compliances": {
      "HardHatCompliance": "Yes",
      "SafetyVestCompliance": "No",
      "SafetyGlassesCompliance": "Yes"
    },
    "event_image_perma_url": "https://example.com/image.jpg"
  }'
```

**Production URL:**
```bash
curl -X POST https://your-app.azurewebsites.net/api/external/addCompliance \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key-here" \
  -d '{
    "workerid": "W-0001",
    "filterid": "db8cam13_lehighhansonteh_prd|saferack_person",
    "timestamp": "2024-01-15T14:30:00Z",
    "compliances": {
      "HardHatCompliance": "Yes",
      "SafetyVestCompliance": "No"
    }
  }'
```
</details>

### Tenant Seeding API

Create and seed new tenants with demo data via external API. **Supports updating existing tenants** with additional admin users and new configurations.

**Endpoint:** `POST /api/external/seedTenant`

**Headers:**
```
Content-Type: application/json
x-api-key: your-api-key-here
```

**Key Features:**
- **Existing Tenant Detection**: Automatically detects if a tenant with the same `COMPANY_NAME` and `TENANT_TYPE` exists
- **Additional Admin Users**: Adds new admin users if the provided user details differ from existing ones
- **Configuration Override**: Completely overrides `DATA_VOLUME` and other configurations with new values
- **Incremental Seeding**: Adds new data based on updated configuration without losing existing data

**Request Body:**
```json
{
  "TENANT_TYPE": "Farm",
  "COMPANY_NAME": "Green Valley Farm",
  "COMPANY_SLUG": "green-valley-farm",
  "COMPANY_DOMAIN": "greenvalleyfarm.com",
  "THEME": {
    "primaryColor": "#2E7D32",
    "secondaryColor": "#FFC107",
    "logo": "https://example.com/logo.png"
  },
  "ADMIN_USER": {
    "firstName": "Jane",
    "lastName": "Manager",
    "email": "jane.manager@greenvalleyfarm.com",
    "password": "SecurePassword456!"
  },
  "DATA_VOLUME": {
    "locations": 12,
    "zonesPerLocation": 4,
    "devicesPerZone": 3,
    "animalCount": 100,
    "pastureCount": 8,
    "herdCount": 5
  }
}
```

<details>
<summary><strong>cURL Commands</strong></summary>

**Create PPE Tenant:**
```bash
curl -X POST http://localhost:3000/api/external/seedTenant \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key-here" \
  -d '{
    "TENANT_TYPE": "PPE",
    "COMPANY_NAME": "SafeWork Industries",
    "ADMIN_USER": {
      "firstName": "John",
      "lastName": "Safety",
      "email": "john@safework.com",
      "password": "SecurePass123!"
    },
    "DATA_VOLUME": {
      "locations": 5,
      "zonesPerLocation": 2,
      "devicesPerZone": 1,
      "ppeItemsCount": 3
    }
  }'
```

**Create Farm Tenant:**
```bash
curl -X POST http://localhost:3000/api/external/seedTenant \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key-here" \
  -d '{
    "TENANT_TYPE": "Farm",
    "COMPANY_NAME": "Green Valley Farm",
    "ADMIN_USER": {
      "firstName": "Jane",
      "lastName": "Manager",
      "email": "jane@greenvalleyfarm.com",
      "password": "SecurePassword456!"
    },
    "DATA_VOLUME": {
      "locations": 8,
      "animalCount": 75,
      "pastureCount": 6,
      "herdCount": 3
    },
    "HERD_MANAGEMENT": {
      "enabled": true,
      "createBreeds": true,
      "animalEvents": {
        "enabled": true,
        "eventsPerDay": {"min": 4, "max": 8}
      }
    }
  }'
```

**Production URL:**
```bash
curl -X POST https://your-app.azurewebsites.net/api/external/seedTenant \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key-here" \
  -d '{
    "TENANT_TYPE": "Farm",
    "COMPANY_NAME": "Ranch Operations",
    "DATA_VOLUME": {
      "locations": 15,
      "animalCount": 200
    }
  }'
```
</details>

**Existing Tenant Behavior:**
- If tenant exists: Adds additional admin user (if different) and re-seeds with new `DATA_VOLUME`
- If tenant doesn't exist: Creates new tenant with provided configuration

**Response for Existing Tenant:**
```json
{
  "success": true,
  "message": "Existing tenant updated with new configuration and admin user",
  "data": {
    "tenantType": "Farm",
    "companyName": "Green Valley Farm",
    "teamId": "existing-team-uuid",
    "adminUserId": "new-admin-user-uuid",
    "isNewTeam": false,
    "seedingCompleted": true,
    "timestamp": "2024-01-15T14:30:00.000Z"
  }
}
```

**Response for New Tenant:**
```json
{
  "success": true,
  "message": "Tenant seeded successfully",
  "data": {
    "tenantType": "Farm",
    "companyName": "Green Valley Farm",
    "teamId": "new-team-uuid",
    "adminUserId": "admin-user-uuid",
    "isNewTeam": true,
    "seedingCompleted": true,
    "timestamp": "2024-01-15T14:30:00.000Z"
  }
}
```

**Use Cases:**
1. **Scale Up Existing Tenant**: Increase `DATA_VOLUME.locations` from 5 to 10 to add more locations
2. **Add Admin Users**: Add different admin users to existing tenants
3. **Update Configuration**: Change herd management or livestock detection settings
4. **Initial Setup**: Create brand new tenants

### Team Management API

Delete teams and all associated data via external API.

**Endpoint:** `DELETE /api/external/deleteTeam?teamId={teamId}`

**Headers:**
```
x-api-key: your-api-key-here
```

**Query Parameters:**
- `teamId` (required): The UUID of the team to delete

**Response:**
```json
{
  "success": true,
  "message": "Team deleted successfully",
  "data": {
    "teamId": "671b2bdb-a383-4c89-a9f3-8710aa2f2eb8",
    "teamName": "Example Company",
    "teamSlug": "example-company",
    "deletedAt": "2024-01-15T14:30:00.000Z"
  }
}
```

**Error Response (Active Subscriptions):**
```json
{
  "error": "Cannot delete team with active subscriptions",
  "details": "Team has 2 active subscription(s). Cancel them first.",
  "activeSubscriptions": [
    {
      "id": "sub_123",
      "endDate": "2024-06-15T00:00:00.000Z"
    }
  ]
}
```

<details>
<summary><strong>cURL Commands</strong></summary>

**Delete Team (Local):**
```bash
curl -X DELETE "http://localhost:3000/api/external/deleteTeam?teamId=671b2bdb-a383-4c89-a9f3-8710aa2f2eb8" \
  -H "x-api-key: your-api-key-here"
```

**Delete Team (Production):**
```bash
curl -X DELETE "https://your-app.azurewebsites.net/api/external/deleteTeam?teamId=671b2bdb-a383-4c89-a9f3-8710aa2f2eb8" \
  -H "x-api-key: your-api-key-here"
```

**Delete with Verbose Output:**
```bash
curl -X DELETE "http://localhost:3000/api/external/deleteTeam?teamId=671b2bdb-a383-4c89-a9f3-8710aa2f2eb8" \
  -H "x-api-key: your-api-key-here" \
  -v
```
</details>

**Features:**
- **Complete Data Cleanup**: Removes all team-related data including locations, devices, compliance records, herd management data, etc.
- **User Handling**: Only deletes users if they don't belong to other teams, otherwise just removes them from the deleted team
- **Subscription Check**: Prevents deletion if team has active subscriptions
- **Cascading Deletion**: Handles all foreign key relationships properly
- **API Key Protected**: Requires valid API key for authentication

**Data Deleted:**
- Team and theme
- All locations, zones, and devices
- PPE compliance and livestock detection records
- Herd management data (animals, breeding records, health records, etc.)
- Licenses and subscriptions
- API keys and invitations
- Team members (conditionally)

### PPE Item Management API

Add new PPE items to the database via external API.

**Endpoint:** `POST /api/external/add-ppe-item`

**Headers:**
```
Content-Type: application/json
x-api-key: your-api-key-here
```

**Request Body:**
```json
{
  "name": "Safety Helmet",
  "description": "Hard hat for construction work"
}
```

**Response (Success - 201):**
```json
{
  "success": true,
  "message": "PPE item created successfully.",
  "data": {
    "id": "uuid-string",
    "name": "Safety Helmet",
    "description": "Hard hat for construction work",
    "createdAt": "2024-01-15T14:30:00.000Z",
    "updatedAt": "2024-01-15T14:30:00.000Z"
  }
}
```

**Response (Error - 409):**
```json
{
  "success": false,
  "message": "PPE item with name \"Safety Helmet\" already exists."
}
```

<details>
<summary><strong>cURL Commands</strong></summary>

**Create PPE Item (Local):**
```bash
curl -X POST http://localhost:3000/api/external/add-ppe-item \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key-here" \
  -d '{
    "name": "Safety Helmet",
    "description": "Hard hat for construction work"
  }'
```

**Create PPE Item with Name Only:**
```bash
curl -X POST http://localhost:3000/api/external/add-ppe-item \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key-here" \
  -d '{
    "name": "Safety Goggles"
  }'
```

**Production URL:**
```bash
curl -X POST https://your-app.azurewebsites.net/api/external/add-ppe-item \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key-here" \
  -d '{
    "name": "Reflective Vest",
    "description": "High-visibility safety vest for outdoor work"
  }'
```

**Test Duplicate Item (Should Return 409):**
```bash
curl -X POST http://localhost:3000/api/external/add-ppe-item \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key-here" \
  -d '{
    "name": "Safety Helmet"
  }' \
  -v
```
</details>

**Validation Rules:**
- **name**: Required, must be non-empty string
- **description**: Optional, must be string if provided
- **Duplicate Prevention**: Case-insensitive name checking
- **Data Sanitization**: Automatic whitespace trimming

**Common PPE Items:**
```bash
# Hard Hat
curl -X POST http://localhost:3000/api/external/add-ppe-item \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key-here" \
  -d '{"name": "Hard Hat", "description": "ANSI Z89.1 compliant hard hat"}'

# Safety Glasses
curl -X POST http://localhost:3000/api/external/add-ppe-item \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key-here" \
  -d '{"name": "Safety Glasses", "description": "ANSI Z87.1 rated safety eyewear"}'

# Steel Toe Boots
curl -X POST http://localhost:3000/api/external/add-ppe-item \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key-here" \
  -d '{"name": "Steel Toe Boots", "description": "ASTM F2413 compliant safety footwear"}'

# High-Vis Vest
curl -X POST http://localhost:3000/api/external/add-ppe-item \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key-here" \
  -d '{"name": "High-Visibility Vest", "description": "Class 2 ANSI 107 reflective vest"}'
```

## Automated Data Generation

### Hourly PPE Compliance Job

Automatically generates 4-5 random PPE compliance records every hour for all PPE teams using Microsoft Power Automate.

**Endpoint:** `POST /api/cron/hourlyPPECompliance`

**Headers:**
```
Content-Type: application/json
x-api-key: your-api-key-here
```

**Schedule:** Every hour

**Response:**
```json
{
  "success": true,
  "message": "Hourly PPE compliance data generated",
  "timestamp": "2024-01-15T14:00:00.000Z",
  "source": "Power Automate",
  "totalRecords": 14,
  "results": [
    {
      "teamId": "team-1",
      "teamName": "SafeWork Industries",
      "recordsCreated": 5
    }
  ]
}
```

<details>
<summary><strong>cURL Commands</strong></summary>

**Manual Test (Local):**
```bash
curl -X POST http://localhost:3000/api/cron/hourlyPPECompliance \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key-here" \
  -d '{}'
```

**Manual Test (Production):**
```bash
curl -X POST https://your-app.azurewebsites.net/api/cron/hourlyPPECompliance \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key-here" \
  -d '{}'
```

**With Verbose Output:**
```bash
curl -X POST http://localhost:3000/api/cron/hourlyPPECompliance \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key-here" \
  -H "Accept: application/json" \
  -d '{}' \
  -v
```
</details>

**Power Automate Setup:**

1. **Create a new Flow**
   - Trigger: Recurrence (every 1 hour)
   - Action: HTTP POST

2. **Configure HTTP Action:**
   - **Method:** POST
   - **URI:** `https://your-app.azurewebsites.net/api/cron/hourlyPPECompliance`
   - **Headers:**
     ```json
     {
       "Content-Type": "application/json",
       "x-api-key": "your-api-key-here"
     }
     ```
   - **Body:** `{}`

3. **Save and Enable** the Flow

**Features:**
- **API Key Protected:** Requires valid API key for authentication
- Automatically finds all PPE teams
- Generates 4-5 random compliance records per team per hour
- Uses existing filter devices and PPE items for each team
- Spreads timestamps throughout the current hour
- 30% chance of including mock image URLs
- Handles errors gracefully per team
- Returns detailed execution results

## Authentication

All external API endpoints require API key authentication. Include your API key in the x-api-key header:

```
x-api-key: your-api-key-here
```

Contact your administrator to obtain an API key.

<details>
<summary><strong>Testing Authentication</strong></summary>

**Test API Key (Any Endpoint):**
```bash
# Should return 401 Unauthorized
curl -X POST http://localhost:3000/api/external/addCompliance \
  -H "Content-Type: application/json"

# Should work with valid API key
curl -X POST http://localhost:3000/api/external/addCompliance \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-valid-api-key"
```

**Test Invalid Method:**
```bash
# Should return 405 Method Not Allowed
curl -X GET http://localhost:3000/api/external/addCompliance \
  -H "x-api-key: your-api-key-here"
```
</details>

## Deployment Notes

### Microsoft Power Automate (Recommended)

The hourly PPE compliance job is configured to run via Microsoft Power Automate flow.

**Advantages:**
- **No Azure configuration needed**
- **Visual workflow designer**
- **Built-in error handling and monitoring**
- **Easy scheduling management**
- **Integration with other Microsoft services**

**Setup Steps:**
1. Go to [Power Automate](https://flow.microsoft.com)
2. Create new automated flow
3. Choose "Recurrence" trigger
4. Add "HTTP" action with endpoint details
5. **Important:** Include API key in Authorization header
6. Test and save the flow

**Alternative Options:**
- Azure Logic Apps
- Azure Functions with Timer Trigger
- External cron services (must include API key)

## Quick Reference

<details>
<summary><strong>All Endpoints Summary</strong></summary>

| Method | Endpoint | Purpose | Auth Required |
|--------|----------|---------|---------------|
| POST | `/api/external/addCompliance` | Add PPE compliance record | ✅ |
| POST | `/api/external/add-ppe-item` | Add new PPE item | ✅ |
| POST | `/api/external/seedTenant` | Create/update tenant with demo data | ✅ |
| DELETE | `/api/external/deleteTeam` | Delete team and all data | ✅ |
| POST | `/api/cron/hourlyPPECompliance` | Generate hourly PPE data | ✅ |

**Base URLs:**
- Local: `http://localhost:3000`
- Production: `https://your-app.azurewebsites.net`

**Required Headers (All Endpoints):**
```
Content-Type: application/json
x-api-key: your-api-key-here
```
</details>

<details>
<summary><strong>Common HTTP Status Codes</strong></summary>

| Code | Meaning | Common Causes |
|------|---------|---------------|
| 200 | OK | Successful GET/DELETE request |
| 201 | Created | Successful POST request |
| 400 | Bad Request | Invalid request body or missing required fields |
| 401 | Unauthorized | Missing or invalid API key |
| 404 | Not Found | Invalid endpoint or resource not found |
| 405 | Method Not Allowed | Using wrong HTTP method |
| 500 | Internal Server Error | Server-side error |

**Example Error Response:**
```json
{
  "error": "Missing required fields",
  "details": "TENANT_TYPE and COMPANY_NAME are required"
}
```
