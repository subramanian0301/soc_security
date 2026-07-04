import asyncio
import json
import sys
import aio_pika
from config import settings
# Import celery tasks
from celery_app import (
    analyze_alert_threat,
    generate_incident_summary,
    analyze_logs_anomaly,
    run_root_cause_analysis,
)

# Queues to consume from
QUEUES = {
    "ai.threat.detection": analyze_alert_threat,
    "ai.incident.summary": generate_incident_summary,
    "ai.log.analysis": analyze_logs_anomaly,
    "ai.root.cause": run_root_cause_analysis,
}

async def process_message(message: aio_pika.IncomingMessage, queue_name: str, task_func):
    async with message.process():
        try:
            body = json.loads(message.body.decode())
            print(f"📥 Received event on queue '{queue_name}': {body}")
            
            # Delegate to Celery task
            if queue_name == "ai.threat.detection" and "alertId" in body:
                task_func.delay(body["alertId"])
            elif queue_name == "ai.incident.summary" and "incidentId" in body:
                task_func.delay(body["incidentId"])
            elif queue_name == "ai.log.analysis" and "logCount" in body:
                task_func.delay(body["logCount"], body.get("sampleLogs", []))
            elif queue_name == "ai.root.cause" and "incidentId" in body:
                task_func.delay(body["incidentId"])
            else:
                # Fallback / generic trigger
                print(f"⚠️ Unknown/generic format on queue {queue_name}. Triggering task anyway.")
                if "alertId" in body:
                    task_func.delay(body["alertId"])
                elif "incidentId" in body:
                    task_func.delay(body["incidentId"])
                else:
                    print("❌ Could not determine task args.")
                    
        except Exception as e:
            print(f"❌ Error processing message from queue '{queue_name}': {str(e)}")

async def main():
    rabbitmq_url = settings.RABBITMQ_URL
    print(f"🔌 Connecting to RabbitMQ at {rabbitmq_url}...")
    
    connection = await aio_pika.connect_robust(rabbitmq_url)
    channel = await connection.channel()
    await channel.set_qos(prefetch_count=10)
    
    print("🐇 RabbitMQ connection established. Registering queue consumers...")
    
    tasks = []
    for queue_name, task_func in QUEUES.items():
        queue = await channel.declare_queue(queue_name, durable=True)
        # Create listener loop for each queue
        async def make_consumer(q, name, func):
            async with q.iterator() as queue_iter:
                async for message in queue_iter:
                    await process_message(message, name, func)
        tasks.append(asyncio.create_task(make_consumer(queue, queue_name, task_func)))
        print(f"👉 Listening on queue: '{queue_name}'")
        
    print("🚀 All consumers are running and waiting for events...")
    # Keep running
    try:
        await asyncio.gather(*tasks)
    finally:
        await connection.close()

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("👋 Consumer service stopped by user.")
        sys.exit(0)
