-- Government Risk Management System - Database Schema
-- Multi-tenant entity-aware design
-- PostgreSQL 15+

-- ============================================================================
-- ENUMS
-- ============================================================================

CREATE TYPE workflow_state AS ENUM (
    'DRAFT',
    'SUBMITTED_BY_CHAMPION',
    'REVIEWED_BY_OWNER',
    'CONSOLIDATED_BY_COORDINATOR',
    'REVIEWED_BY_RMC',
    'APPROVED_BY_RMC',
    'APPROVED_BY_TOP_MANAGEMENT',
    'RETURNED_FOR_CORRECTION'
);

CREATE TYPE user_role AS ENUM (
    'ADMINISTRATOR',
    'RISK_CHAMPION',
    'RISK_OWNER',
    'COORDINATOR',
    'RMC_MEMBER',
    'SENIOR_MANAGEMENT',
    'MINECOFIN_REVIEWER'
);

CREATE TYPE risk_level AS ENUM (
    'VERY_LOW',
    'LOW',
    'MEDIUM',
    'HIGH',
    'VERY_HIGH'
);

CREATE TYPE compliance_status AS ENUM (
    'COMPLIANT',
    'NON_COMPLIANT',
    'PARTIALLY_COMPLIANT',
    'NOT_APPLICABLE'
);

-- ============================================================================
-- ADMINISTRATOR & ENTITY GOVERNANCE MODULE
-- ============================================================================

-- Entities table (multi-tenant root)
CREATE TABLE entities (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    parent_entity_id INTEGER REFERENCES entities(id),
    sector VARCHAR(100),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_entities_code ON entities(code);
CREATE INDEX idx_entities_parent ON entities(parent_entity_id);
CREATE INDEX idx_entities_sector ON entities(sector);
CREATE INDEX idx_entities_active ON entities(is_active);

-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(200) UNIQUE NOT NULL,
    full_name VARCHAR(200) NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    entity_id INTEGER REFERENCES entities(id),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_entity ON users(entity_id);
CREATE INDEX idx_users_active ON users(is_active);

-- Role assignments table
CREATE TABLE role_assignments (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    entity_id INTEGER NOT NULL REFERENCES entities(id),
    role user_role NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    assigned_by INTEGER REFERENCES users(id)
);

CREATE INDEX idx_role_assignments_user ON role_assignments(user_id);
CREATE INDEX idx_role_assignments_entity ON role_assignments(entity_id);
CREATE INDEX idx_role_assignments_active ON role_assignments(is_active);
CREATE INDEX idx_role_assignments_user_entity ON role_assignments(user_id, entity_id);

-- Audit logs table
CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    entity_id INTEGER REFERENCES entities(id),
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(100) NOT NULL,
    resource_id INTEGER,
    details TEXT,
    ip_address VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);

-- ============================================================================
-- RISK REGISTER MANAGEMENT MODULE
-- ============================================================================

-- Risk registers table
CREATE TABLE risk_registers (
    id SERIAL PRIMARY KEY,
    entity_id INTEGER NOT NULL REFERENCES entities(id),
    period_year INTEGER NOT NULL,
    period_quarter INTEGER,
    title VARCHAR(500) NOT NULL,
    current_state workflow_state NOT NULL DEFAULT 'DRAFT',
    created_by INTEGER NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_risk_registers_entity ON risk_registers(entity_id);
CREATE INDEX idx_risk_registers_period ON risk_registers(period_year, period_quarter);
CREATE INDEX idx_risk_registers_state ON risk_registers(current_state);
CREATE INDEX idx_risk_registers_entity_period ON risk_registers(entity_id, period_year);

-- Objectives table
CREATE TABLE objectives (
    id SERIAL PRIMARY KEY,
    risk_register_id INTEGER NOT NULL REFERENCES risk_registers(id) ON DELETE CASCADE,
    entity_id INTEGER NOT NULL REFERENCES entities(id),
    code VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    priority INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_objectives_register ON objectives(risk_register_id);
CREATE INDEX idx_objectives_entity ON objectives(entity_id);

-- Critical success factors table
CREATE TABLE critical_success_factors (
    id SERIAL PRIMARY KEY,
    objective_id INTEGER NOT NULL REFERENCES objectives(id) ON DELETE CASCADE,
    entity_id INTEGER NOT NULL REFERENCES entities(id),
    code VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_csfs_objective ON critical_success_factors(objective_id);
CREATE INDEX idx_csfs_entity ON critical_success_factors(entity_id);

-- Risk sources table
CREATE TABLE risk_sources (
    id SERIAL PRIMARY KEY,
    entity_id INTEGER NOT NULL REFERENCES entities(id),
    code VARCHAR(50) NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_risk_sources_entity ON risk_sources(entity_id);

-- Risk events table
CREATE TABLE risk_events (
    id SERIAL PRIMARY KEY,
    risk_register_id INTEGER NOT NULL REFERENCES risk_registers(id) ON DELETE CASCADE,
    critical_success_factor_id INTEGER REFERENCES critical_success_factors(id),
    entity_id INTEGER NOT NULL REFERENCES entities(id),
    code VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    risk_source_id INTEGER REFERENCES risk_sources(id),
    inherent_likelihood INTEGER CHECK (inherent_likelihood >= 1 AND inherent_likelihood <= 5),
    inherent_impact INTEGER CHECK (inherent_impact >= 1 AND inherent_impact <= 5),
    inherent_risk_score NUMERIC(10, 2),
    residual_likelihood INTEGER CHECK (residual_likelihood >= 1 AND residual_likelihood <= 5),
    residual_impact INTEGER CHECK (residual_impact >= 1 AND residual_impact <= 5),
    residual_risk_score NUMERIC(10, 2),
    risk_owner_id INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_risk_events_register ON risk_events(risk_register_id);
CREATE INDEX idx_risk_events_entity ON risk_events(entity_id);
CREATE INDEX idx_risk_events_csf ON risk_events(critical_success_factor_id);
CREATE INDEX idx_risk_events_source ON risk_events(risk_source_id);
CREATE INDEX idx_risk_events_owner ON risk_events(risk_owner_id);
CREATE INDEX idx_risk_events_residual_score ON risk_events(residual_risk_score);

-- Risk effects table
CREATE TABLE risk_effects (
    id SERIAL PRIMARY KEY,
    risk_event_id INTEGER NOT NULL REFERENCES risk_events(id) ON DELETE CASCADE,
    entity_id INTEGER NOT NULL REFERENCES entities(id),
    effect_type VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    impact_score INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_risk_effects_event ON risk_effects(risk_event_id);
CREATE INDEX idx_risk_effects_entity ON risk_effects(entity_id);

-- Controls table
CREATE TABLE controls (
    id SERIAL PRIMARY KEY,
    risk_event_id INTEGER NOT NULL REFERENCES risk_events(id) ON DELETE CASCADE,
    entity_id INTEGER NOT NULL REFERENCES entities(id),
    code VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    control_type VARCHAR(100),
    effectiveness_score INTEGER CHECK (effectiveness_score >= 1 AND effectiveness_score <= 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_controls_event ON controls(risk_event_id);
CREATE INDEX idx_controls_entity ON controls(entity_id);

-- Indicators table (KRI/KPI)
CREATE TABLE indicators (
    id SERIAL PRIMARY KEY,
    risk_event_id INTEGER NOT NULL REFERENCES risk_events(id) ON DELETE CASCADE,
    entity_id INTEGER NOT NULL REFERENCES entities(id),
    indicator_type VARCHAR(20) NOT NULL CHECK (indicator_type IN ('KRI', 'KPI')),
    code VARCHAR(50) NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    threshold_min NUMERIC(10, 2),
    threshold_max NUMERIC(10, 2),
    unit VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_indicators_event ON indicators(risk_event_id);
CREATE INDEX idx_indicators_entity ON indicators(entity_id);
CREATE INDEX idx_indicators_type ON indicators(indicator_type);

-- Compliance items table
CREATE TABLE compliance_items (
    id SERIAL PRIMARY KEY,
    risk_event_id INTEGER NOT NULL REFERENCES risk_events(id) ON DELETE CASCADE,
    entity_id INTEGER NOT NULL REFERENCES entities(id),
    requirement TEXT NOT NULL,
    regulation_reference VARCHAR(200),
    compliance_status compliance_status,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_compliance_items_event ON compliance_items(risk_event_id);
CREATE INDEX idx_compliance_items_entity ON compliance_items(entity_id);
CREATE INDEX idx_compliance_items_status ON compliance_items(compliance_status);

-- ============================================================================
-- RISK MONITORING MODULE
-- ============================================================================

-- Treatment plans table
CREATE TABLE treatment_plans (
    id SERIAL PRIMARY KEY,
    risk_event_id INTEGER NOT NULL REFERENCES risk_events(id),
    entity_id INTEGER NOT NULL REFERENCES entities(id),
    treatment_type VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    responsible_person_id INTEGER REFERENCES users(id),
    target_completion_date TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_treatment_plans_event ON treatment_plans(risk_event_id);
CREATE INDEX idx_treatment_plans_entity ON treatment_plans(entity_id);
CREATE INDEX idx_treatment_plans_responsible ON treatment_plans(responsible_person_id);
CREATE INDEX idx_treatment_plans_status ON treatment_plans(status);

-- Indicator records table (KRI/KPI periodic records)
CREATE TABLE indicator_records (
    id SERIAL PRIMARY KEY,
    indicator_id INTEGER NOT NULL REFERENCES indicators(id) ON DELETE CASCADE,
    entity_id INTEGER NOT NULL REFERENCES entities(id),
    record_date TIMESTAMP WITH TIME ZONE NOT NULL,
    value NUMERIC(10, 2) NOT NULL,
    period_year INTEGER NOT NULL,
    period_quarter INTEGER,
    comments TEXT,
    recorded_by INTEGER NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_indicator_records_indicator ON indicator_records(indicator_id);
CREATE INDEX idx_indicator_records_entity ON indicator_records(entity_id);
CREATE INDEX idx_indicator_records_date ON indicator_records(record_date);
CREATE INDEX idx_indicator_records_period ON indicator_records(period_year, period_quarter);

-- Compliance status records table
CREATE TABLE compliance_status_records (
    id SERIAL PRIMARY KEY,
    compliance_item_id INTEGER NOT NULL REFERENCES compliance_items(id),
    entity_id INTEGER NOT NULL REFERENCES entities(id),
    record_date TIMESTAMP WITH TIME ZONE NOT NULL,
    status compliance_status NOT NULL,
    evidence TEXT,
    period_year INTEGER NOT NULL,
    period_quarter INTEGER,
    recorded_by INTEGER NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_compliance_status_records_item ON compliance_status_records(compliance_item_id);
CREATE INDEX idx_compliance_status_records_entity ON compliance_status_records(entity_id);
CREATE INDEX idx_compliance_status_records_date ON compliance_status_records(record_date);
CREATE INDEX idx_compliance_status_records_period ON compliance_status_records(period_year, period_quarter);

-- Incidents table
CREATE TABLE incidents (
    id SERIAL PRIMARY KEY,
    risk_event_id INTEGER REFERENCES risk_events(id),
    entity_id INTEGER NOT NULL REFERENCES entities(id),
    incident_date TIMESTAMP WITH TIME ZONE NOT NULL,
    description TEXT NOT NULL,
    impact_assessment TEXT,
    financial_impact NUMERIC(15, 2),
    status VARCHAR(50) NOT NULL,
    reported_by INTEGER NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_incidents_event ON incidents(risk_event_id);
CREATE INDEX idx_incidents_entity ON incidents(entity_id);
CREATE INDEX idx_incidents_date ON incidents(incident_date);
CREATE INDEX idx_incidents_status ON incidents(status);

-- ============================================================================
-- WORKFLOW ENGINE MODULE
-- ============================================================================

-- Workflow actions table
CREATE TABLE workflow_actions (
    id SERIAL PRIMARY KEY,
    risk_register_id INTEGER NOT NULL REFERENCES risk_registers(id),
    entity_id INTEGER NOT NULL REFERENCES entities(id),
    from_state workflow_state,
    to_state workflow_state NOT NULL,
    action_type VARCHAR(50) NOT NULL,
    user_id INTEGER NOT NULL REFERENCES users(id),
    comments TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_workflow_actions_register ON workflow_actions(risk_register_id);
CREATE INDEX idx_workflow_actions_entity ON workflow_actions(entity_id);
CREATE INDEX idx_workflow_actions_user ON workflow_actions(user_id);
CREATE INDEX idx_workflow_actions_created ON workflow_actions(created_at);

-- Workflow comments table
CREATE TABLE workflow_comments (
    id SERIAL PRIMARY KEY,
    workflow_action_id INTEGER NOT NULL REFERENCES workflow_actions(id),
    entity_id INTEGER NOT NULL REFERENCES entities(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    comment TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_workflow_comments_action ON workflow_comments(workflow_action_id);
CREATE INDEX idx_workflow_comments_entity ON workflow_comments(entity_id);
CREATE INDEX idx_workflow_comments_user ON workflow_comments(user_id);

-- ============================================================================
-- CONSOLIDATION MODULE
-- ============================================================================

-- Entity reports table
CREATE TABLE entity_reports (
    id SERIAL PRIMARY KEY,
    entity_id INTEGER NOT NULL REFERENCES entities(id),
    report_type VARCHAR(50) NOT NULL,
    period_year INTEGER NOT NULL,
    period_quarter INTEGER,
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    generated_by INTEGER NOT NULL REFERENCES users(id),
    report_data TEXT
);

CREATE INDEX idx_entity_reports_entity ON entity_reports(entity_id);
CREATE INDEX idx_entity_reports_period ON entity_reports(period_year, period_quarter);
CREATE INDEX idx_entity_reports_type ON entity_reports(report_type);

-- Sector reports table
CREATE TABLE sector_reports (
    id SERIAL PRIMARY KEY,
    sector VARCHAR(100) NOT NULL,
    report_type VARCHAR(50) NOT NULL,
    period_year INTEGER NOT NULL,
    period_quarter INTEGER,
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    generated_by INTEGER NOT NULL REFERENCES users(id),
    report_data TEXT
);

CREATE INDEX idx_sector_reports_sector ON sector_reports(sector);
CREATE INDEX idx_sector_reports_period ON sector_reports(period_year, period_quarter);
CREATE INDEX idx_sector_reports_type ON sector_reports(report_type);

-- National reports table
CREATE TABLE national_reports (
    id SERIAL PRIMARY KEY,
    report_type VARCHAR(50) NOT NULL,
    period_year INTEGER NOT NULL,
    period_quarter INTEGER,
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    generated_by INTEGER NOT NULL REFERENCES users(id),
    report_data TEXT
);

CREATE INDEX idx_national_reports_period ON national_reports(period_year, period_quarter);
CREATE INDEX idx_national_reports_type ON national_reports(report_type);

-- ============================================================================
-- COMMENTS AND DOCUMENTATION
-- ============================================================================

COMMENT ON TABLE entities IS 'Government entities - multi-tenant root table';
COMMENT ON TABLE users IS 'System users with entity association';
COMMENT ON TABLE role_assignments IS 'User role assignments per entity';
COMMENT ON TABLE audit_logs IS 'System audit trail for all critical operations';
COMMENT ON TABLE risk_registers IS 'Main risk register documents';
COMMENT ON TABLE objectives IS 'Strategic objectives linked to risk registers';
COMMENT ON TABLE critical_success_factors IS 'Critical success factors linked to objectives';
COMMENT ON TABLE risk_sources IS 'Risk source categorization';
COMMENT ON TABLE risk_events IS 'Individual risk events with scoring';
COMMENT ON TABLE risk_effects IS 'Risk effects/impacts';
COMMENT ON TABLE controls IS 'Risk controls';
COMMENT ON TABLE indicators IS 'Key Risk Indicators (KRI) and Key Performance Indicators (KPI)';
COMMENT ON TABLE compliance_items IS 'Compliance requirements';
COMMENT ON TABLE treatment_plans IS 'Risk treatment plans';
COMMENT ON TABLE indicator_records IS 'Periodic KRI/KPI records';
COMMENT ON TABLE compliance_status_records IS 'Periodic compliance status records';
COMMENT ON TABLE incidents IS 'Risk incidents';
COMMENT ON TABLE workflow_actions IS 'Workflow state transitions and actions';
COMMENT ON TABLE workflow_comments IS 'Comments on workflow actions';
COMMENT ON TABLE entity_reports IS 'Entity-level consolidated reports';
COMMENT ON TABLE sector_reports IS 'Sector-level consolidated reports';
COMMENT ON TABLE national_reports IS 'National-level consolidated reports (MINECOFIN)';

COMMENT ON COLUMN entities.entity_id IS 'Multi-tenant identifier - all business tables include this';
COMMENT ON COLUMN risk_registers.current_state IS 'Current workflow state of the risk register';
COMMENT ON COLUMN risk_events.inherent_risk_score IS 'Calculated as likelihood * impact';
COMMENT ON COLUMN risk_events.residual_risk_score IS 'Calculated after considering controls';
