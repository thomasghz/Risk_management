# Government Risk Management System

A multi-tenant modular monolith platform for government risk management with a reusable workflow engine, supporting entity-level operations and national consolidation at MINECOFIN level.

## Architecture

- **Style**: Multi-Tenant Modular Monolith + Single Reusable Workflow Engine + Analytics Layer
- **Backend**: FastAPI (Python)
- **Database**: PostgreSQL
- **Authentication**: JWT tokens
- **Data Model**: Entity-aware multi-tenant design

## Features

### Core Modules

1. **Administrator & Entity Governance** - System administration and onboarding
2. **Risk Register Management** - Initial risk data capture
3. **Risk Scoring & Formula Engine** - Pure calculation logic for risk scores
4. **Risk Monitoring** - Ongoing quarterly/periodic data recording
5. **Risk Aggregation** - Decision-ready summaries and exception detection
6. **Workflow Engine** - Reusable state machine for approvals
7. **Consolidation** - Entity → Sector → National reporting
8. **Analytics & Dashboards** - Visual representation of risk data

### Workflow States

- DRAFT
- SUBMITTED_BY_CHAMPION
- REVIEWED_BY_OWNER
- CONSOLIDATED_BY_COORDINATOR
- REVIEWED_BY_RMC
- APPROVED_BY_RMC
- APPROVED_BY_TOP_MANAGEMENT
- RETURNED_FOR_CORRECTION (exception state)

### Roles

- **Administrator** (SYSTEM scope)
- **Risk Champion** (ENTITY scope)
- **Risk Owner** (ENTITY scope)
- **Coordinator** (ENTITY scope)
- **RMC Member** (ENTITY scope)
- **Senior Management** (ENTITY scope)
- **MINECOFIN Reviewer** (NATIONAL scope)

## Setup

### Prerequisites

- Python 3.11+
- PostgreSQL 15+
- Docker (optional, for containerized deployment)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

4. Start PostgreSQL database:
   ```bash
   docker-compose up -d db
   ```

5. Run database migrations (if using Alembic):
   ```bash
   alembic upgrade head
   ```

6. Start the API server:
   ```bash
   uvicorn main:app --reload
   ```

The API will be available at `http://localhost:8000`

### Docker Deployment

```bash
docker-compose up -d
```

## API Documentation

Once the server is running, visit:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Key Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user info

### Administration
- `POST /api/admin/entities` - Create entity (Administrator only)
- `GET /api/admin/entities` - List entities
- `POST /api/admin/users` - Create user (Administrator only)

### Risk Registers
- `POST /api/risk-registers` - Create risk register
- `GET /api/risk-registers` - List risk registers
- `GET /api/risk-registers/{id}` - Get risk register

### Workflow
- `POST /api/workflow/actions` - Create workflow action
- `GET /api/workflow/risk-registers/{id}/history` - Get workflow history

## Database Schema

All business tables include `entity_id` for multi-tenant data isolation. Key tables:

- `entities` - Government entities
- `users` - System users
- `role_assignments` - User role assignments per entity
- `risk_registers` - Risk register documents
- `risk_events` - Individual risk events
- `workflow_actions` - Workflow state transitions
- `audit_logs` - System audit trail

## Development Order (Recommended)

1. Database schema (entity-aware) ✅
2. Administrator & onboarding module ✅
3. Workflow engine ✅
4. Risk register module ✅
5. Risk scoring engine ✅
6. Aggregation & analytics (in progress)
7. Dashboards (pending)

## Multi-Tenant Data Isolation

Every business table includes `entity_id` to ensure:
- Secure data isolation between entities
- Support for unlimited entities
- National aggregation capabilities
- No schema duplication

## Return-for-Correction Rule

Users with roles from Risk Owner up to Top Management can return a risk register for correction:
- Risk Champion cannot return (they receive corrections)
- Any return always goes back to Risk Champion
- Return action requires mandatory comments

## License

[Specify your license]

## Support

[Add support information]
