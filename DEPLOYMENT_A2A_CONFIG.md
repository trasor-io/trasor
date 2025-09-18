# A2A Protocol Deployment Configuration

## Issue
The A2A Protocol dashboard doesn't appear in the deployed version because the production environment lacks the necessary configuration.

## Root Cause
- In development: `NODE_ENV=development` automatically enables A2A for tenant 60
- In production: `NODE_ENV=production` requires explicit `ENABLE_A2A_TENANTS` environment variable
- Deployment configuration was missing A2A environment variables

## Solution Applied

### 1. Updated `app.json` for Heroku/Replit Deployments
Added A2A configuration to environment variables:
```json
"ENABLE_A2A_TENANTS": {
  "description": "Comma-separated list of tenant IDs with A2A Protocol access (e.g., '60,45,123')",
  "value": "60",
  "required": false
}
```

### 2. Updated `.env.deployment`
Added production A2A configuration:
```bash
# A2A Protocol Configuration
ENABLE_A2A_TENANTS=60
```

### 3. Configuration Details
- **Tenant 60**: Has A2A Protocol access in all environments
- **Other tenants**: Can be added by updating `ENABLE_A2A_TENANTS` (comma-separated)
- **Global access**: Set `ENABLE_A2A_GLOBAL=true` to enable for all tenants

## Deployment Instructions

### For Replit Deployments:
1. The `app.json` automatically sets `ENABLE_A2A_TENANTS=60`
2. No additional configuration needed

### For Manual Deployments:
Set the environment variable:
```bash
export ENABLE_A2A_TENANTS=60
# or
ENABLE_A2A_TENANTS=60 npm start
```

### For Docker Deployments:
```dockerfile
ENV ENABLE_A2A_TENANTS=60
```

## Verification
After deployment, tenant 60 should see:
- A2A Protocol link in the sidebar
- Access to A2A dashboard with Messages, Policies, and Workflows tabs
- Session-based authentication working properly

## Adding More Tenants
To enable A2A for additional tenants:
```bash
# Single tenant
ENABLE_A2A_TENANTS=60

# Multiple tenants
ENABLE_A2A_TENANTS=60,45,123

# All tenants (use with caution)
ENABLE_A2A_GLOBAL=true
```