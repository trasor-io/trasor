#!/usr/bin/env python3
"""
Simple script to simulate ongoing agent activity for demonstration purposes.
This creates periodic log entries for existing agents to show dashboard updates.
"""

import json
import random
import time
import requests
from datetime import datetime

# Configuration
API_BASE_URL = "http://localhost:5000/v1"
API_KEY = "verifik_live_547176070e596d48956c782c19000823ead0a42f3704d9d3ff4651149182e076"

# Agent configurations
AGENTS = {
    "agent1": {
        "actions": ["Data processing", "File analysis", "Report generation"],
        "typical_data": {
            "records_processed": lambda: random.randint(100, 5000),
            "processing_time": lambda: f"{random.randint(1, 30)} seconds",
            "success_rate": lambda: round(random.uniform(0.85, 0.99), 2)
        }
    },
    "agent2": {
        "actions": ["Model training", "API request", "Data validation"],
        "typical_data": {
            "model": lambda: random.choice(["GPT-4", "Claude-3", "Gemini"]),
            "accuracy": lambda: round(random.uniform(0.80, 0.98), 2),
            "duration": lambda: f"{random.randint(1, 60)} minutes"
        }
    }
}

def create_log_entry(agent_id, action, data, status="success"):
    """Create a single log entry via API"""
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {API_KEY}"
    }
    
    payload = {
        "agentId": agent_id,
        "action": action,
        "data": json.dumps(data),
        "status": status
    }
    
    try:
        response = requests.post(f"{API_BASE_URL}/logs", json=payload, headers=headers)
        if response.status_code == 200:
            result = response.json()
            print(f"✓ Created log for {agent_id}: {action} (ID: {result['id']})")
            return True
        else:
            print(f"✗ Failed to create log for {agent_id}: {response.status_code}")
            return False
    except Exception as e:
        print(f"✗ Error creating log for {agent_id}: {e}")
        return False

def simulate_agent_activity():
    """Simulate periodic agent activity"""
    print("Starting agent activity simulation...")
    print("Press Ctrl+C to stop\n")
    
    try:
        while True:
            # Choose a random agent
            agent_id = random.choice(list(AGENTS.keys()))
            agent_config = AGENTS[agent_id]
            
            # Choose a random action
            action = random.choice(agent_config["actions"])
            
            # Generate realistic data
            data = {}
            for key, value_func in agent_config["typical_data"].items():
                data[key] = value_func()
            
            # Add timestamp
            data["timestamp"] = datetime.now().isoformat()
            
            # Determine status (mostly success)
            status = "success" if random.random() > 0.1 else random.choice(["failure", "processing"])
            
            # Create the log entry
            create_log_entry(agent_id, action, data, status)
            
            # Wait before next activity (30-120 seconds)
            wait_time = random.randint(30, 120)
            print(f"Waiting {wait_time} seconds before next activity...\n")
            time.sleep(wait_time)
            
    except KeyboardInterrupt:
        print("\nStopping agent activity simulation...")

if __name__ == "__main__":
    simulate_agent_activity()