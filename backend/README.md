# Enterprise SOC Automation Platform Backend

A production-ready, highly modular, and scalable backend architecture for an enterprise-grade **Security Operations Center (SOC) Automation Platform**.

## Architecture & Technology Stack

The platform is designed using a **Microservice Architecture** powered by **NestJS** for core business services and **FastAPI** for real-time AI/ML analytics, communicating asynchronously via **RabbitMQ** and sharing a **MySQL 8** database.

```mermaid
graph TB
    Client["Next.js Frontend"] --> Nginx["Nginx Reverse Proxy"]
    Nginx --> Gateway["NestJS API Gateway :3000"]
    Nginx --> FastAPI["FastAPI AI Service :8000"]
    Nginx --> WS["WebSocket Server :3001"]
    
    Gateway --> Auth["Auth Service"]
    Gateway --> User["User Service"]
    Gateway --> Dashboard["Dashboard Service"]
    Gateway --> Asset["Asset Service"]
    Gateway --> Incident["Incident Service"]
    Gateway --> Case["Case Service"]
    Gateway --> Alert["Alert Service"]
    Gateway --> Report["Report Service"]
    Gateway --> Integration["Integration Service"]
    Gateway --> Notification["Notification Service"]
    
    Auth --> MySQL[(MySQL 8)]
    User --> MySQL
    Dashboard --> MySQL
    Asset --> MySQL
    Incident --> MySQL
    Case --> MySQL
    Alert --> MySQL
    
    Gateway --> Redis[(Redis)]
    Auth --> Redis
    
    Gateway --> RabbitMQ{{"RabbitMQ"}}
    RabbitMQ --> FastAPI
    
    Gateway --> BullMQ["BullMQ Jobs"]
    BullMQ --> Redis
    
    Notification --> WS
    Alert --> WS
    Incident --> WS
```

### Core Components
*   **API Gateway & Business Logic (NestJS 22+ & TypeScript)**: Handles authentication, RBAC authorization, CRUD operations, reporting (PDF, Excel, CSV), WebSocket management, and task queuing (BullMQ).
*   **AI/ML Service (FastAPI & Python 3.12)**: Serves AI models for threat detection, log anomaly analysis, root cause mapping, threat actor attribution, and Security Copilot interactive chat.
*   **Message Broker (RabbitMQ)**: Facilitates inter-service decoupled communication between NestJS and FastAPI.
*   **Job Queues (BullMQ & Celery)**: BullMQ manages Node.js background tasks (e.g. PDF generation, webhooks), while Celery runs heavy python AI model inference in background workers.
*   **Caching & Session Storage (Redis)**: Manages JWT revocation, rate limiting counters, and dashboard widgets cache.
*   **Database (MySQL 8 & Prisma ORM)**: Central relational storage with UUID primary keys and soft deletes.
*   **Proxy & Router (Nginx)**: Routes traffic to the correct gateway port or WebSocket server.

---

## Port Mappings & Services

| Service | Port | Description |
| :--- | :--- | :--- |
| **Nginx Proxy** | `80` / `443` | Public entry point routing `/api/v1/ai/*` to FastAPI, `/ws` to WebSockets, rest to NestJS |
| **NestJS Gateway** | `3000` | Gateway REST API server |
| **NestJS WS** | `3001` | Socket.IO WebSocket server |
| **FastAPI App** | `8000` | Python AI REST API server (Swagger docs at `/api/v1/ai/docs`) |
| **RabbitMQ** | `5672` / `15672` | AMQP port and Management UI console |
| **Redis** | `6379` | Key-value store for caches, blacklists, and queues |
| **MySQL** | `3306` | Relational database storage |

---

## Setup & Getting Started

### Prerequisites
*   [Docker](https://www.docker.com/) and Docker Compose
*   [Node.js 22+](https://nodejs.org/) (for local development)
*   [Python 3.12+](https://www.python.org/) (for local development)

### Quick Start with Docker
The entire stack can be launched via Docker Compose.

1.  **Clone the repository** and navigate to the backend workspace directory.
2.  **Configure environment variables**:
    ```bash
    cp .env.example .env
    ```
3.  **Launch the containerized environment**:
    ```bash
    npm run docker:up
    ```
    *This builds the NestJS and FastAPI services, downloads databases/brokers, and sets up health checks.*
4.  **Run Database Migrations & Seeding**:
    ```bash
    npx prisma migrate dev
    npm run db:seed
    ```
    *This runs schema migrations and seeds the database with admin accounts, mock assets, logs, alerts, and playbooks.*

---

## Verification & Testing

### Automated Tests
Run Node.js (NestJS) unit and integration tests:
```bash
npm run test
```

Run Python (FastAPI) unit and integration tests (using pytest):
```bash
cd fastapi-ai
pip install -r requirements.txt
pytest
```

### Manual Verification
*   **Interactive API documentation**:
    *   NestJS Core API: [http://localhost:3000/docs](http://localhost:3000/docs)
    *   FastAPI AI Service: [http://localhost:8000/api/v1/ai/docs](http://localhost:8000/api/v1/ai/docs)
*   **Admin Console Accounts**:
    *   **Email**: `admin@socplatform.local`
    *   **Password**: `SecureP@ss123`
    *   **Role**: `super_admin`
