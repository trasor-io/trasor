"""
Verifik.io Python SDK (Preview)
Simple client for interacting with the Verifik.io API.
"""

import requests
import json

class VerifikClient:
    def __init__(self, base_url="https://api.verifik.io/v1", api_key=None):
        self.base_url = base_url.rstrip("/")
        self.api_key = api_key  # Reserved for future use

    def log_event(self, agent_name, action, inputs=None, outputs=None,
                  metadata=None, workflow_id=None, status=None):
        """
        Create a new audit log entry.

        Args:
            agent_name (str): Name of the agent.
            action (str): Action performed.
            inputs (dict, optional): Input payload.
            outputs (dict, optional): Output payload.
            metadata (dict, optional): Additional metadata.
            workflow_id (str, optional): Workflow identifier.
            status (str, optional): Status (e.g., "success", "error").

        Returns:
            dict: API response as JSON.
        """
        url = f"{self.base_url}/log"

        payload = {
            "agent_name": agent_name,
            "action": action,
            "inputs": inputs or {},
            "outputs": outputs or {},
            "metadata": metadata or {},
            "workflow_id": workflow_id,
            "status": status
        }

        headers = {
            "Content-Type": "application/json"
        }

        # Future auth support
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"

        try:
            response = requests.post(url, headers=headers, json=payload)
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            print(f"[Verifik.io SDK] API request failed: {e}")
            return None


if __name__ == "__main__":
    client = VerifikClient(base_url="http://localhost:8000")

    result = client.log_event(
        agent_name="DemoAgent-1",
        action="API call",
        inputs={"sample": "input"},
        outputs={"sample": "output"},
        metadata={"test": "sdk"},
        workflow_id="demo-workflow-1",
        status="success"
    )

    print("Created log:", result)