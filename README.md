# SAAS

## External API Endpoints

### PPE Compliance API

Add PPE compliance records via external API.

**Endpoint:** `POST /api/external/addCompliance`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer your-api-key-here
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

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/external/addCompliance \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-api-key-here" \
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

### Tenant Seeding API

Create and seed new tenants with demo data via external API.

**Endpoint:** `POST /api/external/seedTenant`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer your-api-key-here
```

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
    "firstName": "John",
    "lastName": "Smith",
    "email": "john.smith@greenvalleyfarm.com",
    "password": "SecurePassword123!"
  },
  "DATA_VOLUME": {
    "locations": 8,
    "zonesPerLocation": 3,
    "devicesPerZone": 2,
    "workersCount": 15,
    "livestockCount": 4,
    "ppeItemsCount": 5,
    "animalCount": 75,
    "pastureCount": 6,
    "herdCount": 3
  },
  "DATABASE_OPTIONS": {
    "cleanBeforeSeeding": false
  }
}
```

**Minimal Request (only required fields):**
```json
{
  "TENANT_TYPE": "Farm",
  "COMPANY_NAME": "Basic Farm Co"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/external/seedTenant \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-api-key-here" \
  -d '{
    "TENANT_TYPE": "Farm",
    "COMPANY_NAME": "Green Valley Farm",
    "ADMIN_USER": {
      "firstName": "John",
      "lastName": "Smith",
      "password": "SecurePassword123!"
    },
    "DATA_VOLUME": {
      "locations": 5,
      "animalCount": 25
    }
  }'
```

**Supported Tenant Types:**
- `PPE`: Personal Protective Equipment monitoring
- `Farm`: Agricultural and livestock management

**Response:**
```json
{
  "success": true,
  "message": "Tenant seeded successfully",
  "data": {
    "tenantType": "Farm",
    "companyName": "Green Valley Farm",
    "teamId": "team-uuid-here",
    "adminUserId": "user-uuid-here",
    "seedingCompleted": true,
    "timestamp": "2024-01-15T14:30:00.000Z"
  }
}
```

## Automated Data Generation

### Hourly PPE Compliance Job

Automatically generates 4-5 random PPE compliance records every hour for all PPE teams using Microsoft Power Automate.

**Endpoint:** `POST /api/cron/hourlyPPECompliance`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer your-api-key-here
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
       "Authorization": "Bearer your-api-key-here"
     }
     ```
   - **Body:** `{}`

3. **Save and Enable** the Flow

**Manual Test:**
```bash
curl -X POST https://your-app.azurewebsites.net/api/cron/hourlyPPECompliance \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-api-key-here" \
  -d '{}'
```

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

All external API endpoints require API key authentication. Include your API key in the Authorization header:

```
Authorization: Bearer your-api-key-here
```

Contact your administrator to obtain an API key.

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
