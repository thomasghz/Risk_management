# Database Schema Files

This directory contains SQL scripts for database schema management.

## Files

### `schema.sql`
Complete database schema with all tables, indexes, constraints, and enums.
- Creates all ENUM types (workflow_state, user_role, risk_level, compliance_status)
- Creates all tables with proper foreign keys
- Creates indexes for performance
- Includes table and column comments

**Usage:**
```bash
psql -U postgres -d risk_management_db -f schema.sql
```

### `drop_schema.sql`
Drops all tables and enums in reverse dependency order.
Use this to completely remove the schema.

**Usage:**
```bash
psql -U postgres -d risk_management_db -f drop_schema.sql
```

### `init_sample_data.sql`
Sample data for development and testing.
- Creates sample entities (MINECOFIN, MINAGRI, MINEDUC, etc.)
- Creates sample users with roles
- Creates sample risk sources

**Note:** Password hashes in this file are placeholders. In production, generate proper bcrypt hashes using `UserService.hash_password()`.

**Usage:**
```bash
psql -U postgres -d risk_management_db -f init_sample_data.sql
```

## Quick Setup

1. Create database:
```bash
createdb -U postgres risk_management_db
```

2. Create schema:
```bash
psql -U postgres -d risk_management_db -f schema.sql
```

3. (Optional) Load sample data:
```bash
psql -U postgres -d risk_management_db -f init_sample_data.sql
```

## Using with Docker

If using Docker Compose:

```bash
# Start database
docker-compose up -d db

# Wait for database to be ready, then:
docker exec -i risk_management_db psql -U postgres -d risk_management_db < schema.sql

# (Optional) Load sample data
docker exec -i risk_management_db psql -U postgres -d risk_management_db < init_sample_data.sql
```

## Schema Features

### Multi-Tenant Design
- All business tables include `entity_id` for data isolation
- Foreign key constraints ensure referential integrity
- Indexes on `entity_id` for efficient queries

### Indexes
- Primary keys on all tables
- Foreign key indexes for joins
- Composite indexes for common query patterns
- Indexes on workflow states, periods, and dates

### Constraints
- CHECK constraints on risk scores (1-5 scale)
- UNIQUE constraints on codes and usernames
- NOT NULL constraints on required fields
- Foreign key constraints with CASCADE where appropriate

### Enums
- `workflow_state`: All workflow states
- `user_role`: All user roles
- `risk_level`: Risk level classifications
- `compliance_status`: Compliance status values

## Table Relationships

```
entities (root)
├── users
│   └── role_assignments
├── risk_registers
│   ├── objectives
│   │   └── critical_success_factors
│   └── risk_events
│       ├── risk_effects
│       ├── controls
│       ├── indicators
│       │   └── indicator_records
│       ├── compliance_items
│       │   └── compliance_status_records
│       ├── treatment_plans
│       └── incidents
└── entity_reports

sector_reports (aggregated)
national_reports (aggregated)
```

## Maintenance

### Backup
```bash
pg_dump -U postgres risk_management_db > backup.sql
```

### Restore
```bash
psql -U postgres -d risk_management_db < backup.sql
```

### Reset Database
```bash
# Drop and recreate
dropdb -U postgres risk_management_db
createdb -U postgres risk_management_db
psql -U postgres -d risk_management_db -f schema.sql
```
