#!/usr/bin/env python3
"""
Seed script to populate demo audit logs for Verifik.io (SQLite version)
This script creates realistic demo data with proper hash chaining
"""

import sqlite3
import os
import json
import hashlib
import random
from datetime import datetime, timedelta

# Demo agent names
AGENT_NAMES = ["DemoAgent-1", "DemoAgent-2", "DemoAgent-3"]

# Demo actions
ACTIONS = ["API call", "File upload", "Data processing", "User authentication"]

# Demo statuses
STATUSES = ["success", "error", "processing"]

# Demo workflow IDs
WORKFLOW_IDS = ["demo-workflow-1", "demo-workflow-2"]

DB_PATH = 'trustlayer.db'

def generate_hash(data: str, previous_hash: str = None) -> str:
    """Generate SHA-256 hash for audit log entry"""
    combined_data = f"{previous_hash or ''}{data}"
    return hashlib.sha256(combined_data.encode()).hexdigest()

def generate_demo_logs(count=20):
    """Generate demo audit log entries"""
    logs = []
    base_time = datetime.utcnow() - timedelta(hours=4)

    for i in range(count):
        timestamp = base_time + timedelta(minutes=i * 12)
        agent_name = random.choice(AGENT_NAMES)
        action = random.choice(ACTIONS)
        status = random.choice(STATUSES)
        workflow_id = random.choice(WORKFLOW_IDS)

        data_payload = {
            "status": status,
            "workflow_id": workflow_id,
            "duration_ms": random.randint(50, 2000)
        }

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

        log_entry = {
            "timestamp": timestamp.isoformat(),
            "agent_name": agent_name,
            "action": action,
            "inputs": json.dumps({"example": "input"}),
            "outputs": json.dumps({"example": "output"}),
            "metadata": json.dumps(data_payload),
            "status": status,
            "workflow_id": workflow_id
        }

        logs.append(log_entry)

    return logs

def seed_database():
    print("Seeding demo audit logs into trustlayer.db...")

    if not os.path.exists(DB_PATH):
        print(f"Error: Database file '{DB_PATH}' does not exist.")
        return

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    try:
        # Check if demo data already exists
        cursor.execute("SELECT COUNT(*) FROM logs WHERE agent_name LIKE 'DemoAgent-%'")
        count = cursor.fetchone()[0]
        if count > 0:
            print(f"Demo data already exists ({count} records). Skipping seed.")
            return

        # Get latest hash for chaining
        cursor.execute("SELECT hash FROM logs ORDER BY id DESC LIMIT 1")
        row = cursor.fetchone()
        previous_hash = row[0] if row else None

        demo_logs = generate_demo_logs(20)

        for log in demo_logs:
            hash_data = f"{log['timestamp']}{log['agent_name']}{log['action']}{log['inputs']}{log['outputs']}{log['metadata']}{log['status']}{log['workflow_id']}"
            current_hash = generate_hash(hash_data, previous_hash)

            cursor.execute("""
                INSERT INTO logs (agent_name, action, inputs, outputs, metadata, timestamp, hash, previous_hash, workflow_id, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                log['agent_name'],
                log['action'],
                log['inputs'],
                log['outputs'],
                log['metadata'],
                log['timestamp'],
                current_hash,
                previous_hash,
                log['workflow_id'],
                log['status']
            ))

            previous_hash = current_hash

        conn.commit()
        print(f"Successfully seeded {len(demo_logs)} demo audit logs.")

    except Exception as e:
        print(f"Error during seeding: {e}")
        conn.rollback()
    finally:
        cursor.close()
        conn.close()

if __name__ == "__main__":
    print("Verifik.io Demo Data Seeder")
    print("===========================")
    seed_database()
