-- Drop all tables in reverse dependency order
-- Use this script to completely remove the schema

-- ============================================================================
-- CONSOLIDATION MODULE
-- ============================================================================

DROP TABLE IF EXISTS national_reports CASCADE;
DROP TABLE IF EXISTS sector_reports CASCADE;
DROP TABLE IF EXISTS entity_reports CASCADE;

-- ============================================================================
-- WORKFLOW ENGINE MODULE
-- ============================================================================

DROP TABLE IF EXISTS workflow_comments CASCADE;
DROP TABLE IF EXISTS workflow_actions CASCADE;

-- ============================================================================
-- RISK MONITORING MODULE
-- ============================================================================

DROP TABLE IF EXISTS incidents CASCADE;
DROP TABLE IF EXISTS compliance_status_records CASCADE;
DROP TABLE IF EXISTS indicator_records CASCADE;
DROP TABLE IF EXISTS treatment_plans CASCADE;

-- ============================================================================
-- RISK REGISTER MANAGEMENT MODULE
-- ============================================================================

DROP TABLE IF EXISTS compliance_items CASCADE;
DROP TABLE IF EXISTS indicators CASCADE;
DROP TABLE IF EXISTS controls CASCADE;
DROP TABLE IF EXISTS risk_effects CASCADE;
DROP TABLE IF EXISTS risk_events CASCADE;
DROP TABLE IF EXISTS risk_sources CASCADE;
DROP TABLE IF EXISTS critical_success_factors CASCADE;
DROP TABLE IF EXISTS objectives CASCADE;
DROP TABLE IF EXISTS risk_registers CASCADE;

-- ============================================================================
-- ADMINISTRATOR & ENTITY GOVERNANCE MODULE
-- ============================================================================

DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS role_assignments CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS entities CASCADE;

-- ============================================================================
-- ENUMS
-- ============================================================================

DROP TYPE IF EXISTS compliance_status CASCADE;
DROP TYPE IF EXISTS risk_level CASCADE;
DROP TYPE IF EXISTS user_role CASCADE;
DROP TYPE IF EXISTS workflow_state CASCADE;
