# Agent API Integration Guide

## Connection Details
- **Base URL**: `https://api.trasor.io`
- **Endpoints**: 
  - `POST /v1/logs` - Create audit logs
  - `GET /v1/stats` - Get dashboard statistics
  - `GET /v1/logs` - Get audit logs list
- **API Key**: `verifik_live_547176070e596d48956c782c19000823ead0a42f3704d9d3ff4651149182e076`

## Request Format

### Headers
```
Content-Type: application/json
Authorization: Bearer verifik_live_547176070e596d48956c782c19000823ead0a42f3704d9d3ff4651149182e076
```

### Request Body
```json
{
  "agentId": "agent1",           // Required: Your agent identifier
  "action": "data_processing",   // Required: Action being performed
  "data": "{}",                  // Optional: JSON string with additional data
  "status": "success"            // Optional: success, failure, processing, etc.
}
```

## Example cURL Request
```bash
curl -X POST "https://api.trasor.io/v1/logs" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer verifik_live_547176070e596d48956c782c19000823ead0a42f3704d9d3ff4651149182e076" \
  -d '{
    "agentId": "agent1",
    "action": "data_processing",
    "data": "{\"records\": 1000, \"duration\": \"5.2s\"}",
    "status": "success"
  }'
```

## Response Format
```json
{
  "id": 7,
  "timestamp": "2025-07-17T11:31:10.181Z",
  "agentId": "agent1",
  "action": "data_processing",
  "data": "{\"records\": 1000, \"duration\": \"5.2s\"}",
  "status": "success",
  "hash": "17ce4dd20cc72dc6b65241fd543fce85b41d16f9a57fb8ea3dade71070853d8d",
  "previousHash": "3db146152620bd93563ba12bdd5cd477f965e0e24e16b45ae26479412dab821d",
  "verified": true
}
```

## Common Issues
1. **401 Unauthorized**: Check API key format and Bearer token
2. **400 Bad Request**: Ensure agentId and action are provided
3. **500 Internal Server Error**: Check server logs for detailed error

## Testing Connection
The API endpoints are live and working. Test with curl or your preferred HTTP client.

### Get Statistics
```bash
curl -H "Authorization: Bearer verifik_live_547176070e596d48956c782c19000823ead0a42f3704d9d3ff4651149182e076" \
  "https://api.trasor.io/v1/stats"
```

### Get Logs
```bash
curl -H "Authorization: Bearer verifik_live_547176070e596d48956c782c19000823ead0a42f3704d9d3ff4651149182e076" \
  "https://api.trasor.io/v1/logs?limit=10"
```

**Important**: If your application is currently using `/stats` or `/logs` endpoints, please update them to use `/v1/stats` and `/v1/logs` respectively. The `/v1/` prefix is required for proper API routing.