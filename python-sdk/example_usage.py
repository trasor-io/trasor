"""
Example usage of the Trasor.io Python SDK

This script demonstrates how to use the SDK for various AI agent workflows
including CrewAI, LangChain, and custom agents.
"""

from trasor import TrasorClient
from trasor.exceptions import TrasorError, AuthenticationError, ValidationError, APIError

# Example 1: Basic usage
def basic_usage_example():
    """Basic SDK usage example"""
    print("=== Basic Usage Example ===")
    
    # Initialize client (replace with your actual API key)
    client = TrasorClient(api_key="trasor_live_your_api_key_here")
    
    try:
        # Log a simple event
        response = client.log_event(
            agent_name="data_processor",
            action="process_customer_data",
            status="success"
        )
        print(f"✓ Log created with ID: {response['id']}")
        print(f"✓ Hash: {response['hash']}")
        
    except AuthenticationError:
        print("✗ Invalid API key. Please check your credentials.")
    except ValidationError as e:
        print(f"✗ Validation error: {e}")
    except APIError as e:
        print(f"✗ API error: {e}")
    except TrasorError as e:
        print(f"✗ SDK error: {e}")


# Example 2: Comprehensive logging
def comprehensive_logging_example():
    """Example with all log parameters"""
    print("\n=== Comprehensive Logging Example ===")
    
    client = TrasorClient(api_key="trasor_live_your_api_key_here")
    
    try:
        response = client.log_event(
            agent_name="email_agent",
            action="send_notification",
            inputs={
                "recipient": "user@example.com",
                "template": "welcome_email",
                "personalization": {"name": "John Doe"}
            },
            outputs={
                "message_id": "msg_123456",
                "status": "sent",
                "delivery_time": "2024-01-14T10:30:00Z"
            },
            metadata={
                "campaign_id": "camp_789",
                "ab_test_variant": "A",
                "processing_time": "1.2s"
            },
            workflow_id="workflow_456",
            status="success"
        )
        
        print(f"✓ Comprehensive log created: {response['id']}")
        print(f"✓ Agent: {response['agentId']}")
        print(f"✓ Action: {response['action']}")
        print(f"✓ Verified: {response['verified']}")
        
    except TrasorError as e:
        print(f"✗ Error: {e}")


# Example 3: CrewAI integration
def crewai_integration_example():
    """Example of integrating with CrewAI"""
    print("\n=== CrewAI Integration Example ===")
    
    client = TrasorClient(api_key="trasor_live_your_api_key_here")
    
    # Simulate CrewAI workflow
    agents = ["research_analyst", "content_writer", "editor"]
    workflow_id = "crewai_content_workflow_001"
    
    try:
        # Log workflow start
        client.log_event(
            agent_name="workflow_orchestrator",
            action="start_workflow",
            inputs={"agents": agents, "task": "Create blog post about AI trends"},
            metadata={"framework": "crewai", "version": "0.25.0"},
            workflow_id=workflow_id,
            status="started"
        )
        
        # Log each agent's work
        for i, agent in enumerate(agents):
            client.log_event(
                agent_name=agent,
                action="execute_task",
                inputs={"task_order": i + 1},
                outputs={"status": "completed", "duration": f"{i+2}.{i}s"},
                metadata={"framework": "crewai", "agent_role": agent},
                workflow_id=workflow_id,
                status="success"
            )
        
        # Log workflow completion
        client.log_event(
            agent_name="workflow_orchestrator",
            action="complete_workflow",
            outputs={"final_result": "Blog post created successfully"},
            metadata={"framework": "crewai", "total_agents": len(agents)},
            workflow_id=workflow_id,
            status="completed"
        )
        
        print("✓ CrewAI workflow logged successfully")
        
    except TrasorError as e:
        print(f"✗ CrewAI logging error: {e}")


# Example 4: LangChain integration
def langchain_integration_example():
    """Example of integrating with LangChain"""
    print("\n=== LangChain Integration Example ===")
    
    client = TrasorClient(api_key="trasor_live_your_api_key_here")
    
    try:
        # Log LLM call
        client.log_event(
            agent_name="langchain_llm",
            action="generate_response",
            inputs={
                "prompt": "Explain quantum computing in simple terms",
                "model": "gpt-3.5-turbo",
                "temperature": 0.7
            },
            outputs={
                "response": "Quantum computing is...",
                "tokens_used": 150,
                "response_time": "2.3s"
            },
            metadata={
                "framework": "langchain",
                "chain_type": "llm_chain",
                "cost_estimate": "$0.0003"
            },
            workflow_id="langchain_qa_session_001",
            status="success"
        )
        
        # Log chain execution
        client.log_event(
            agent_name="langchain_chain",
            action="execute_chain",
            inputs={"chain_type": "sequential", "steps": 3},
            outputs={"final_answer": "Quantum computing explanation", "confidence": 0.95},
            metadata={"framework": "langchain", "total_steps": 3},
            workflow_id="langchain_qa_session_001",
            status="success"
        )
        
        print("✓ LangChain workflow logged successfully")
        
    except TrasorError as e:
        print(f"✗ LangChain logging error: {e}")


# Example 5: Error handling and recovery
def error_handling_example():
    """Example of comprehensive error handling"""
    print("\n=== Error Handling Example ===")
    
    # Test with invalid API key
    client = VerifikClient(api_key="verifik_live_invalid_key")
    
    try:
        client.log_event(
            agent_name="test_agent",
            action="test_action"
        )
    except AuthenticationError:
        print("✓ Correctly caught authentication error")
    
    # Test with invalid parameters
    client = TrasorClient(api_key="trasor_live_your_api_key_here")
    
    try:
        client.log_event(
            agent_name="",  # Invalid empty agent name
            action="test_action"
        )
    except ValidationError as e:
        print(f"✓ Correctly caught validation error: {e}")
    
    try:
        client.log_event(
            agent_name="test_agent",
            action="test_action",
            inputs="invalid_input"  # Should be dict, not string
        )
    except ValidationError as e:
        print(f"✓ Correctly caught parameter validation error: {e}")


# Example 6: Context manager usage
def context_manager_example():
    """Example using context manager for automatic cleanup"""
    print("\n=== Context Manager Example ===")
    
    try:
        with VerifikClient(api_key="verifik_live_your_api_key_here") as client:
            # Log event within context
            response = client.log_event(
                agent_name="context_agent",
                action="test_context_manager",
                metadata={"usage": "context_manager"}
            )
            print(f"✓ Log created in context: {response['id']}")
        
        # Client session is automatically closed here
        print("✓ Context manager cleanup completed")
        
    except TrasorError as e:
        print(f"✗ Context manager error: {e}")


# Example 7: Async mode and batch operations
def async_usage_example():
    """Example using async mode for high-performance logging"""
    import asyncio
    from verifikio import VerifikClient
    
    async def run_async_example():
        # Initialize client with async_mode=True
        client = VerifikClient(api_key=API_KEY, async_mode=True)
        
        try:
            print("\n=== Async Single Event Example ===")
            
            # Log single event asynchronously
            response = await client.log_event(
                agent_name="async-processor",
                action="process_batch",
                inputs={"batch_size": 1000},
                outputs={"processed": 995, "failed": 5},
                status="success"
            )
            print(f"Async log created: {response['id']}")
            
            print("\n=== Batch Logging Example ===")
            
            # Prepare multiple events
            events = [
                {
                    "agent_name": "data-validator",
                    "action": "validate_schema",
                    "inputs": {"schema": "user_profile"},
                    "status": "success"
                },
                {
                    "agent_name": "data-transformer",
                    "action": "transform_data",
                    "inputs": {"records": 100},
                    "outputs": {"transformed": 100},
                    "metadata": {"duration_ms": 250}
                },
                {
                    "agent_name": "data-loader",
                    "action": "load_to_database",
                    "inputs": {"table": "users"},
                    "outputs": {"inserted": 100},
                    "status": "success"
                }
            ]
            
            # Send all events in one batch request
            batch_response = await client.log_batch(events)
            print(f"Batch created {len(batch_response)} logs")
            
            # Other async operations
            logs = await client.get_logs(limit=5)
            print(f"\nRetrieved {len(logs['logs'])} recent logs")
            
            # Verify chain
            verification = await client.verify_chain()
            print(f"Chain integrity: {verification['isValid']}")
            
        finally:
            await client.close()
    
    # Run the async example
    print("Running async examples...")
    asyncio.run(run_async_example())


def batch_operations_example():
    """Example of logging multiple events efficiently"""
    print("\n=== Batch Operations Example ===")
    
    client = TrasorClient(api_key="trasor_live_your_api_key_here")
    workflow_id = "batch_processing_workflow"
    
    try:
        # Method 1: Using log_batch for efficient bulk logging
        print("Method 1: Batch logging with log_batch()")
        
        batch_events = [
            {
                "agent_name": "data_validator",
                "action": "validate_input",
                "inputs": {"batch_item": 1},
                "outputs": {"valid": True},
                "metadata": {"batch_id": "batch_001"},
                "workflow_id": workflow_id,
                "status": "success"
            },
            {
                "agent_name": "data_processor",
                "action": "process_data",
                "inputs": {"batch_item": 2},
                "outputs": {"processed": 100},
                "metadata": {"batch_id": "batch_001"},
                "workflow_id": workflow_id,
                "status": "success"
            },
            {
                "agent_name": "data_enricher",
                "action": "enrich_data",
                "inputs": {"batch_item": 3},
                "outputs": {"enriched_fields": 5},
                "metadata": {"batch_id": "batch_001"},
                "workflow_id": workflow_id,
                "status": "success"
            },
            {
                "agent_name": "data_exporter",
                "action": "export_results",
                "inputs": {"batch_item": 4},
                "outputs": {"exported_records": 100},
                "metadata": {"batch_id": "batch_001"},
                "workflow_id": workflow_id,
                "status": "success"
            }
        ]
        
        # Send all events in one API call
        batch_response = client.log_batch(batch_events)
        print(f"✓ Batch logged {len(batch_response)} events in single request")
        
        # Method 2: Sequential logging (less efficient but sometimes necessary)
        print("\nMethod 2: Sequential logging")
        
        log_ids = []
        for i, event in enumerate(batch_events):
            response = client.log_event(**event)
            log_ids.append(response["id"])
        
        print(f"✓ Sequential logging completed: {len(log_ids)} events")
        
    except TrasorError as e:
        print(f"✗ Batch processing error: {e}")


# Example 8: Retrieving and analyzing logs
def retrieve_logs_example():
    """Example of retrieving and analyzing logs"""
    print("\n=== Retrieve Logs Example ===")
    
    client = TrasorClient(api_key="trasor_live_your_api_key_here")
    
    try:
        # Get recent logs
        logs_response = client.get_logs(limit=10)
        logs = logs_response["logs"]
        pagination = logs_response["pagination"]
        
        print(f"✓ Retrieved {len(logs)} logs")
        print(f"✓ Total logs available: {pagination['total']}")
        
        # Analyze logs
        if logs:
            print("\nLog Analysis:")
            agents = {}
            for log in logs:
                agent = log["agentId"]
                agents[agent] = agents.get(agent, 0) + 1
            
            print("Agent activity:")
            for agent, count in agents.items():
                print(f"  {agent}: {count} events")
        
        # Get account stats
        stats = client.get_stats()
        print(f"\n✓ Account Stats:")
        print(f"  Total logs: {stats['totalLogs']}")
        print(f"  Chain integrity: {stats['chainIntegrity']}%")
        
        # Verify chain integrity
        verification = client.verify_chain()
        print(f"\n✓ Chain Verification:")
        print(f"  Chain valid: {verification['isValid']}")
        
    except TrasorError as e:
        print(f"✗ Retrieval error: {e}")


def main():
    """Run all examples"""
    print("Verifik.io Python SDK Examples")
    print("=" * 40)
    
    # Note: Replace "verifik_live_your_api_key_here" with your actual API key
    print("Note: Replace API key placeholders with your actual Verifik.io API key")
    print("Get your API key at: https://verifik.io/settings")
    print()
    
    # Run examples (commented out to avoid actual API calls)
    # Uncomment and add your API key to run these examples
    
    # basic_usage_example()
    # comprehensive_logging_example()
    # crewai_integration_example()
    # langchain_integration_example()
    # error_handling_example()
    # context_manager_example()
    # async_usage_example()  # NEW: Async support with batch logging
    # batch_operations_example()
    # retrieve_logs_example()
    
    print("Examples completed. Uncomment functions above to run with your API key.")


if __name__ == "__main__":
    main()