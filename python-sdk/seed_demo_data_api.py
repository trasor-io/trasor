#!/usr/bin/env python3
"""
Seed script to populate demo audit logs for Verifik.io
This script creates realistic demo data using the API endpoints
"""

import json
import random
import requests
from datetime import datetime, timedelta

# API endpoint
API_BASE_URL = "http://localhost:5000/api/v1"

# Demo agent names
AGENT_NAMES = ["DemoAgent-1", "DemoAgent-2", "DemoAgent-3"]

# Demo actions
ACTIONS = ["API call", "File upload", "Data processing", "User authentication"]

# Demo statuses
STATUSES = ["success", "error", "processing"]

# Demo workflow IDs
WORKFLOW_IDS = ["demo-workflow-1", "demo-workflow-2"]

def generate_demo_logs(count: int = 20):
    """Generate demo audit log entries"""
    logs = []
    base_time = datetime.now() - timedelta(hours=4)
    
    for i in range(count):
        # Spread timestamps over last 4 hours
        timestamp = base_time + timedelta(minutes=i * 12)
        
        # Random selections
        agent_id = random.choice(AGENT_NAMES)
        action = random.choice(ACTIONS)
        status = random.choice(STATUSES)
        workflow_id = random.choice(WORKFLOW_IDS)
        
        # Generate demo data payload
        data_payload = {
            "status": status,
            "workflow_id": workflow_id,
            "duration_ms": random.randint(50, 2000),
        }
        
        # Add action-specific data
        if action == "API call":
            data_payload.update({
                "endpoint": f"/api/v1/{random.choice(['users', 'data', 'process'])}",
                "method": random.choice(["GET", "POST", "PUT"]),
                "response_code": 200 if status == "success" else random.choice([400, 500])
            })
        elif action == "File upload":
            data_payload.update({
                "filename": f"demo_file_{i}.{random.choice(['csv', 'json', 'txt'])}",
                "size_bytes": random.randint(1000, 1000000)
            })
        elif action == "Data processing":
            data_payload.update({
                "records_processed": random.randint(100, 10000),
                "processing_type": random.choice(["transform", "aggregate", "filter"])
            })
        elif action == "User authentication":
            data_payload.update({
                "user_id": f"demo_user_{random.randint(1, 10)}",
                "auth_method": random.choice(["password", "oauth", "token"])
            })
        
        # Create log entry
        log_entry = {
            "agentId": agent_id,
            "action": action,
            "data": json.dumps(data_payload)
        }
        
        logs.append(log_entry)
    
    return logs

def seed_via_api():
    """Seed demo logs via API endpoints"""
    try:
        # First check if the API is running
        stats_response = requests.get(f"{API_BASE_URL}/stats")
        if stats_response.status_code != 200:
            print(f"Error: API not responding. Status code: {stats_response.status_code}")
            return
        
        stats = stats_response.json()
        if stats['totalLogs'] > 0:
            print(f"Database already contains {stats['totalLogs']} logs. Skipping seed.")
            return
        
        # Generate demo logs
        demo_logs = generate_demo_logs(20)
        
        # Post each log via API
        success_count = 0
        for i, log in enumerate(demo_logs):
            try:
                response = requests.post(
                    f"{API_BASE_URL}/logs",
                    json=log,
                    headers={"Content-Type": "application/json"}
                )
                
                if response.status_code in [200, 201]:
                    success_count += 1
                    print(f"Created log {i+1}/20: {log['agentId']} - {log['action']}")
                else:
                    print(f"Failed to create log {i+1}: {response.status_code}")
                    
            except Exception as e:
                print(f"Error creating log {i+1}: {e}")
        
        print(f"\nSuccessfully seeded {success_count} demo audit logs")
        
        # Verify chain integrity
        verify_response = requests.get(f"{API_BASE_URL}/verify")
        if verify_response.status_code == 200:
            verify_data = verify_response.json()
            if verify_data['isValid']:
                print("✓ Chain integrity verified")
            else:
                print("✗ Chain integrity check failed:", verify_data.get('errorMessage'))
        
    except requests.exceptions.ConnectionError:
        print("Error: Cannot connect to the API. Make sure the server is running on http://localhost:3000")
    except Exception as e:
        print(f"Error seeding database: {e}")

if __name__ == "__main__":
    print("Verifik.io Demo Data Seeder (API Version)")
    print("==========================================")
    print("Connecting to http://localhost:5000/api/v1")
    seed_via_api()