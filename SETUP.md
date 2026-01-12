# Setup Instructions

## Quick Start

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Configure Environment

Copy `.env.example` to `.env` and update with your database credentials:

```bash
cp .env.example .env
```

Edit `.env`:
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/risk_management_db
SECRET_KEY=your-secret-key-change-in-production
```

### 3. Start Database

Using Docker:
```bash
docker-compose up -d db
```

Or use your existing PostgreSQL instance.

### 4. Initialize Database

The application will automatically create tables on first run. Alternatively, use Alembic:

```bash
# Create initial migration
alembic revision --autogenerate -m "Initial migration"

# Apply migrations
alembic upgrade head
```

### 5. Create Initial Administrator User

You'll need to create an administrator user. You can do this via Python:

```python
from database.base import SessionLocal
from modules.admin.user_service import UserService
from schemas.common import UserCreate

db = SessionLocal()
admin_user = UserService.create_user(
    db,
    UserCreate(
        username="admin",
        email="admin@example.com",
        full_name="System Administrator",
        password="admin123",  # Change this!
        entity_id=None  # Administrator has no entity
    ),
    created_by_user_id=1  # Will need to adjust
)
db.close()
```

Or use the API after creating the first user manually in the database.

### 6. Start the API Server

```bash
uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`

### 7. Access API Documentation

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Testing the API

### 1. Login

```bash
curl -X POST "http://localhost:8000/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'
```

### 2. Create Entity (as Administrator)

```bash
curl -X POST "http://localhost:8000/api/admin/entities" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "MINECOFIN",
    "name": "Ministry of Finance",
    "sector": "Finance"
  }'
```

### 3. Create Risk Register

```bash
curl -X POST "http://localhost:8000/api/risk-registers" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "period_year": 2024,
    "period_quarter": 1,
    "title": "Q1 2024 Risk Register"
  }'
```

## Project Structure

```
.
├── alembic/                  # Database migrations
├── auth/                      # Authentication module
├── database/                  # Database configuration and models
├── modules/                   # Business logic modules
│   ├── admin/                # Administrator & Entity Governance
│   ├── workflow/             # Workflow Engine
│   ├── risk_register/        # Risk Register Management
│   ├── risk_scoring/         # Risk Scoring Engine
│   ├── risk_monitoring/      # Risk Monitoring
│   ├── risk_aggregation/     # Risk Aggregation
│   └── consolidation/        # Consolidation
├── schemas/                   # Pydantic schemas/DTOs
├── main.py                   # FastAPI application
├── requirements.txt          # Python dependencies
├── docker-compose.yml        # Docker configuration
└── README.md                 # Project documentation
```

## Key Features Implemented

✅ Multi-tenant data isolation (entity_id in all tables)
✅ Role-based access control
✅ Workflow engine with state machine
✅ Risk scoring calculations
✅ Return-for-correction workflow
✅ Audit logging
✅ Entity → Sector → National consolidation

## Development Notes

- All business tables include `entity_id` for multi-tenant isolation
- Workflow states are enforced at the service layer
- Risk Champion cannot return risk registers (they receive corrections)
- All returns go back to DRAFT state
- Comments are mandatory for return actions

## Next Steps

1. Add more API endpoints for complete CRUD operations
2. Implement frontend dashboard
3. Add unit and integration tests
4. Set up CI/CD pipeline
5. Configure production environment variables
6. Add API rate limiting
7. Implement caching for aggregation queries
