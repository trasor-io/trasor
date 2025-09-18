# A2A Protocol Deployment Troubleshooting

## Problem: "A2A Protocol Unavailable" in Deployed Version

### Root Cause
The deployed application shows "A2A Protocol Unavailable" because the production environment lacks the `ENABLE_A2A_TENANTS=60` environment variable.

### How to Fix

#### For Replit Deployments:
1. Go to your Replit project settings
2. Navigate to "Secrets" or "Environment Variables" 
3. Add: `ENABLE_A2A_TENANTS=60`
4. Redeploy your application

#### For Heroku/Other Platforms:
```bash
# Set environment variable
heroku config:set ENABLE_A2A_TENANTS=60

# Or for other platforms
export ENABLE_A2A_TENANTS=60
```

#### For Docker:
```dockerfile
ENV ENABLE_A2A_TENANTS=60
```

### Verification Steps
After setting the environment variable and redeploying:

1. **Test the API endpoint directly:**
   ```bash
   curl -s "https://your-app.replit.app/v1/user/a2a-access" \
     -H "Cookie: your-session-cookie"
   ```
   Should return: `{"hasAccess":true,"userId":60,"reason":"enabled"}`

2. **Check server logs:**
   Look for: `[A2A Config] A2A Protocol enabled for specific tenants: 60`

3. **Test the dashboard:**
   Navigate to `/a2a-dashboard` - should show the actual dashboard, not the unavailable message

### Common Issues

1. **Environment variable not set:** Most common cause
2. **Wrong tenant ID:** Make sure your user ID is 60
3. **Cache issues:** Clear browser cache after redeployment
4. **Session issues:** Log out and log back in

### Development vs Production
- **Development:** Auto-enables A2A for tenant 60 when `NODE_ENV=development`
- **Production:** Requires explicit `ENABLE_A2A_TENANTS=60` environment variable

### Files Updated for Deployment Support
- `app.json`: Added ENABLE_A2A_TENANTS configuration
- `.env.deployment`: Added production A2A settings
- `server/a2a-config.ts`: Handles environment-based configuration