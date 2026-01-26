"""
Database models with entity-aware multi-tenant design
Every business table includes entity_id for data isolation
"""
from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Text, Boolean, Numeric, Enum as SQLEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database.base import Base
import enum


# ============================================================================
# ENUMS
# ============================================================================

class WorkflowState(str, enum.Enum):
    """Workflow states for risk register approval"""
    DRAFT = "DRAFT"
    SUBMITTED_BY_CHAMPION = "SUBMITTED_BY_CHAMPION"
    REVIEWED_BY_OWNER = "REVIEWED_BY_OWNER"
    CONSOLIDATED_BY_COORDINATOR = "CONSOLIDATED_BY_COORDINATOR"
    REVIEWED_BY_RMC = "REVIEWED_BY_RMC"
    APPROVED_BY_RMC = "APPROVED_BY_RMC"
    APPROVED_BY_TOP_MANAGEMENT = "APPROVED_BY_TOP_MANAGEMENT"
    RETURNED_FOR_CORRECTION = "RETURNED_FOR_CORRECTION"


class Role(str, enum.Enum):
    """User roles with scope"""
    ADMINISTRATOR = "ADMINISTRATOR"  # SYSTEM scope
    RISK_CHAMPION = "RISK_CHAMPION"  # ENTITY scope
    RISK_OWNER = "RISK_OWNER"  # ENTITY scope
    COORDINATOR = "COORDINATOR"  # ENTITY scope
    RMC_MEMBER = "RMC_MEMBER"  # ENTITY scope
    SENIOR_MANAGEMENT = "SENIOR_MANAGEMENT"  # ENTITY scope
    MINECOFIN_REVIEWER = "MINECOFIN_REVIEWER"  # NATIONAL scope


class RiskLevel(str, enum.Enum):
    """Risk levels"""
    VERY_LOW = "VERY_LOW"
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    VERY_HIGH = "VERY_HIGH"


class ComplianceStatus(str, enum.Enum):
    """Compliance status"""
    COMPLIANT = "COMPLIANT"
    NON_COMPLIANT = "NON_COMPLIANT"
    PARTIALLY_COMPLIANT = "PARTIALLY_COMPLIANT"
    NOT_APPLICABLE = "NOT_APPLICABLE"


# ============================================================================
# ADMINISTRATOR & ENTITY GOVERNANCE MODULE
# ============================================================================

class Entity(Base):
    """Government entities (multi-tenant root)"""
    __tablename__ = "entities"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), unique=True, nullable=False, index=True)
    name = Column(String(200), nullable=False)
    parent_entity_id = Column(Integer, ForeignKey("entities.id"), nullable=True)
    sector = Column(String(100), nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    parent = relationship("Entity", remote_side=[id], backref="children")
    users = relationship("User", back_populates="entity")
    risk_registers = relationship("RiskRegister", back_populates="entity")


class User(Base):
    """System users"""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(100), unique=True, nullable=False, index=True)
    email = Column(String(200), unique=True, nullable=False, index=True)
    full_name = Column(String(200), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    entity_id = Column(Integer, ForeignKey("entities.id"), nullable=True)  # NULL for ADMINISTRATOR
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    entity = relationship("Entity", back_populates="users")
    role_assignments = relationship("RoleAssignment", back_populates="user")
    workflow_actions = relationship("WorkflowAction", back_populates="user")


class RoleAssignment(Base):
    """User role assignments per entity"""
    __tablename__ = "role_assignments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    entity_id = Column(Integer, ForeignKey("entities.id"), nullable=False)
    role = Column(SQLEnum(Role), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    assigned_at = Column(DateTime(timezone=True), server_default=func.now())
    assigned_by = Column(Integer, ForeignKey("users.id"), nullable=True)

    # Relationships
    user = relationship("User", foreign_keys=[user_id], back_populates="role_assignments")
    entity = relationship("Entity")
    assigner = relationship("User", foreign_keys=[assigned_by])


class AuditLog(Base):
    """System audit logs"""
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    entity_id = Column(Integer, ForeignKey("entities.id"), nullable=True)
    action = Column(String(100), nullable=False)
    resource_type = Column(String(100), nullable=False)
    resource_id = Column(Integer, nullable=True)
    details = Column(Text, nullable=True)
    ip_address = Column(String(50), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)

    # Relationships
    user = relationship("User")


# ============================================================================
# RISK REGISTER MANAGEMENT MODULE
# ============================================================================

class RiskRegister(Base):
    """Risk register (main risk document) - Parent table"""
    __tablename__ = "risk_registers"

    id = Column(Integer, primary_key=True, index=True)
    entity_id = Column(Integer, ForeignKey("entities.id"), nullable=False, index=True)
    department = Column(String(200), nullable=True)  # Department name
    assessed_unit = Column(String(200), nullable=False)  # Assessed Unit (e.g., "Risk Management")
    period_year = Column(Integer, nullable=False, index=True)
    period_quarter = Column(Integer, nullable=True)
    title = Column(String(500), nullable=False)
    current_state = Column(SQLEnum(WorkflowState), default=WorkflowState.DRAFT, nullable=False, index=True)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    entity = relationship("Entity", back_populates="risk_registers")
    creator = relationship("User", foreign_keys=[created_by])
    objectives = relationship("Objective", back_populates="risk_register", cascade="all, delete-orphan")
    risk_events = relationship("RiskEvent", back_populates="risk_register", cascade="all, delete-orphan")
    workflow_actions = relationship("WorkflowAction", back_populates="risk_register")


class Objective(Base):
    """Strategic objectives"""
    __tablename__ = "objectives"

    id = Column(Integer, primary_key=True, index=True)
    risk_register_id = Column(Integer, ForeignKey("risk_registers.id"), nullable=False)
    entity_id = Column(Integer, ForeignKey("entities.id"), nullable=False, index=True)
    code = Column(String(50), nullable=False)
    description = Column(Text, nullable=False)
    priority = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    risk_register = relationship("RiskRegister", back_populates="objectives")
    critical_success_factors = relationship("CriticalSuccessFactor", back_populates="objective", cascade="all, delete-orphan")


class CriticalSuccessFactor(Base):
    """Critical success factors linked to objectives"""
    __tablename__ = "critical_success_factors"

    id = Column(Integer, primary_key=True, index=True)
    objective_id = Column(Integer, ForeignKey("objectives.id"), nullable=False)
    entity_id = Column(Integer, ForeignKey("entities.id"), nullable=False, index=True)
    code = Column(String(50), nullable=False)
    description = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    objective = relationship("Objective", back_populates="critical_success_factors")
    risk_events = relationship("RiskEvent", back_populates="critical_success_factor")


class RiskEvent(Base):
    """Risk events - Child of Risk Register"""
    __tablename__ = "risk_events"

    id = Column(Integer, primary_key=True, index=True)
    risk_register_id = Column(Integer, ForeignKey("risk_registers.id"), nullable=False)
    critical_success_factor_id = Column(Integer, ForeignKey("critical_success_factors.id"), nullable=True)
    entity_id = Column(Integer, ForeignKey("entities.id"), nullable=False, index=True)
    code = Column(String(50), nullable=False)
    description = Column(Text, nullable=False)
    
    # Risk Source and Effect (text fields for now, can link to tables)
    risk_source_id = Column(Integer, ForeignKey("risk_sources.id"), nullable=True)
    risk_source_description = Column(Text, nullable=True)  # Direct description if not using lookup
    risk_effect_description = Column(Text, nullable=True)  # Risk effect description
    
    # Inherent Risk Assessment
    inherent_likelihood = Column(Integer, nullable=True)  # 1-5 scale
    inherent_impact_financial = Column(Integer, nullable=True)  # Financial loss impact (1-5)
    inherent_impact_reputation = Column(Integer, nullable=True)  # Reputation impact (1-5)
    inherent_impact_human_capital = Column(Integer, nullable=True)  # Human capital impact (1-5)
    inherent_impact_service_delivery = Column(Integer, nullable=True)  # Service delivery impact (1-5)
    inherent_impact_regulatory = Column(Integer, nullable=True)  # Regulatory impact (1-5)
    inherent_impact_projects = Column(Integer, nullable=True)  # Projects impact (1-5)
    inherent_impact_information_systems = Column(Integer, nullable=True)  # Information systems impact (1-5)
    inherent_overall_consequence = Column(Integer, nullable=True)  # Overall inherent consequence (1-5)
    inherent_risk_level = Column(SQLEnum(RiskLevel), nullable=True)  # IRL - Inherent Risk Level
    
    # Current Controls
    current_controls_description = Column(Text, nullable=True)  # Description of current controls
    
    # Residual Risk Assessment
    residual_likelihood = Column(Integer, nullable=True)  # 1-5 scale
    residual_impact_financial = Column(Integer, nullable=True)  # Financial loss impact (1-5)
    residual_impact_reputation = Column(Integer, nullable=True)  # Reputation impact (1-5)
    residual_impact_human_capital = Column(Integer, nullable=True)  # Human capital impact (1-5)
    residual_impact_service_delivery = Column(Integer, nullable=True)  # Service delivery impact (1-5)
    residual_impact_regulatory = Column(Integer, nullable=True)  # Regulatory impact (1-5)
    residual_impact_projects = Column(Integer, nullable=True)  # Projects impact (1-5)
    residual_impact_information_systems = Column(Integer, nullable=True)  # Information systems impact (1-5)
    residual_overall_consequence = Column(Integer, nullable=True)  # Overall residual consequence (1-5)
    residual_risk_level = Column(SQLEnum(RiskLevel), nullable=True)  # RRL - Residual Risk Level
    
    # Risk Evaluation
    risk_evaluation = Column(String(20), nullable=True)  # "Accept" or "Treat"
    
    # Calculated scores (for backward compatibility and reporting)
    inherent_risk_score = Column(Numeric(10, 2), nullable=True)
    residual_risk_score = Column(Numeric(10, 2), nullable=True)
    
    risk_owner_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    risk_register = relationship("RiskRegister", back_populates="risk_events")
    critical_success_factor = relationship("CriticalSuccessFactor", back_populates="risk_events")
    risk_source = relationship("RiskSource", back_populates="risk_events")
    risk_owner = relationship("User", foreign_keys=[risk_owner_id])
    risk_effects = relationship("RiskEffect", back_populates="risk_event", cascade="all, delete-orphan")
    controls = relationship("Control", back_populates="risk_event", cascade="all, delete-orphan")
    indicators = relationship("Indicator", back_populates="risk_event", cascade="all, delete-orphan")
    compliance_items = relationship("ComplianceItem", back_populates="risk_event", cascade="all, delete-orphan")
    treatment_plans = relationship("TreatmentPlan", back_populates="risk_event", cascade="all, delete-orphan")


class RiskSource(Base):
    """Risk sources (categorization)"""
    __tablename__ = "risk_sources"

    id = Column(Integer, primary_key=True, index=True)
    entity_id = Column(Integer, ForeignKey("entities.id"), nullable=False, index=True)
    code = Column(String(50), nullable=False)
    name = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    risk_events = relationship("RiskEvent", back_populates="risk_source")


class RiskEffect(Base):
    """Risk effects/impacts"""
    __tablename__ = "risk_effects"

    id = Column(Integer, primary_key=True, index=True)
    risk_event_id = Column(Integer, ForeignKey("risk_events.id"), nullable=False)
    entity_id = Column(Integer, ForeignKey("entities.id"), nullable=False, index=True)
    effect_type = Column(String(100), nullable=False)  # Financial, Operational, Reputational, etc.
    description = Column(Text, nullable=False)
    impact_score = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    risk_event = relationship("RiskEvent", back_populates="risk_effects")


class Control(Base):
    """Risk controls"""
    __tablename__ = "controls"

    id = Column(Integer, primary_key=True, index=True)
    risk_event_id = Column(Integer, ForeignKey("risk_events.id"), nullable=False)
    entity_id = Column(Integer, ForeignKey("entities.id"), nullable=False, index=True)
    code = Column(String(50), nullable=False)
    description = Column(Text, nullable=False)
    control_type = Column(String(100), nullable=True)  # Preventive, Detective, Corrective
    effectiveness_score = Column(Integer, nullable=True)  # 1-5 scale
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    risk_event = relationship("RiskEvent", back_populates="controls")


class Indicator(Base):
    """Key Risk Indicators (KRI) and Key Performance Indicators (KPI)"""
    __tablename__ = "indicators"

    id = Column(Integer, primary_key=True, index=True)
    risk_event_id = Column(Integer, ForeignKey("risk_events.id"), nullable=False)
    entity_id = Column(Integer, ForeignKey("entities.id"), nullable=False, index=True)
    indicator_type = Column(String(20), nullable=False)  # KRI or KPI
    code = Column(String(50), nullable=False)
    name = Column(String(200), nullable=False)  # Key Risk Indicator or KPI name
    description = Column(Text, nullable=True)
    frequency = Column(String(50), nullable=True)  # Frequency (e.g., "Quarterly", "Monthly")
    threshold_green_amber = Column(Numeric(10, 2), nullable=True)  # Green/Amber threshold
    threshold_amber_red = Column(Numeric(10, 2), nullable=True)  # Amber/Red threshold
    responsible_person_id = Column(Integer, ForeignKey("users.id"), nullable=True)  # Responsibility
    unit = Column(String(50), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    risk_event = relationship("RiskEvent", back_populates="indicators")
    responsible_person = relationship("User", foreign_keys=[responsible_person_id])
    indicator_records = relationship("IndicatorRecord", back_populates="indicator", cascade="all, delete-orphan")


class ComplianceItem(Base):
    """Compliance Management - Key Controls and Compliance Questions"""
    __tablename__ = "compliance_items"

    id = Column(Integer, primary_key=True, index=True)
    risk_event_id = Column(Integer, ForeignKey("risk_events.id"), nullable=False)
    entity_id = Column(Integer, ForeignKey("entities.id"), nullable=False, index=True)
    key_control = Column(Text, nullable=False)  # Key Control description
    compliance_question = Column(Text, nullable=False)  # Compliance question
    frequency = Column(String(50), nullable=True)  # Frequency (e.g., "Quarterly", "Monthly")
    responsible_person_id = Column(Integer, ForeignKey("users.id"), nullable=True)  # Responsibility
    requirement = Column(Text, nullable=True)  # Optional: additional requirement details
    regulation_reference = Column(String(200), nullable=True)
    compliance_status = Column(SQLEnum(ComplianceStatus), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    risk_event = relationship("RiskEvent", back_populates="compliance_items")
    responsible_person = relationship("User", foreign_keys=[responsible_person_id])


# ============================================================================
# RISK MONITORING MODULE
# ============================================================================

class TreatmentPlan(Base):
    """Risk treatment plans - Improvement Actions"""
    __tablename__ = "treatment_plans"

    id = Column(Integer, primary_key=True, index=True)
    risk_event_id = Column(Integer, ForeignKey("risk_events.id"), nullable=False)
    entity_id = Column(Integer, ForeignKey("entities.id"), nullable=False, index=True)
    improvement_action = Column(Text, nullable=False)  # Improvement Action description
    due_date = Column(DateTime(timezone=True), nullable=True)  # Due date for the action
    responsible_person_id = Column(Integer, ForeignKey("users.id"), nullable=True)  # Responsibility
    treatment_type = Column(String(100), nullable=True)  # Avoid, Mitigate, Transfer, Accept (optional)
    status = Column(String(50), nullable=False, default="Planned")  # Planned, In Progress, Completed, Cancelled
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    risk_event = relationship("RiskEvent", back_populates="treatment_plans")
    responsible_person = relationship("User", foreign_keys=[responsible_person_id])


class IndicatorRecord(Base):
    """Periodic KRI/KPI records"""
    __tablename__ = "indicator_records"

    id = Column(Integer, primary_key=True, index=True)
    indicator_id = Column(Integer, ForeignKey("indicators.id"), nullable=False)
    entity_id = Column(Integer, ForeignKey("entities.id"), nullable=False, index=True)
    record_date = Column(DateTime(timezone=True), nullable=False, index=True)
    value = Column(Numeric(10, 2), nullable=False)
    period_year = Column(Integer, nullable=False, index=True)
    period_quarter = Column(Integer, nullable=True, index=True)
    comments = Column(Text, nullable=True)
    recorded_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    indicator = relationship("Indicator", back_populates="indicator_records")
    recorder = relationship("User", foreign_keys=[recorded_by])


class ComplianceStatusRecord(Base):
    """Periodic compliance status records"""
    __tablename__ = "compliance_status_records"

    id = Column(Integer, primary_key=True, index=True)
    compliance_item_id = Column(Integer, ForeignKey("compliance_items.id"), nullable=False)
    entity_id = Column(Integer, ForeignKey("entities.id"), nullable=False, index=True)
    record_date = Column(DateTime(timezone=True), nullable=False, index=True)
    status = Column(SQLEnum(ComplianceStatus), nullable=False)
    evidence = Column(Text, nullable=True)
    period_year = Column(Integer, nullable=False, index=True)
    period_quarter = Column(Integer, nullable=True, index=True)
    recorded_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    compliance_item = relationship("ComplianceItem")
    recorder = relationship("User", foreign_keys=[recorded_by])


class Incident(Base):
    """Risk incidents"""
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    risk_event_id = Column(Integer, ForeignKey("risk_events.id"), nullable=True)
    entity_id = Column(Integer, ForeignKey("entities.id"), nullable=False, index=True)
    incident_date = Column(DateTime(timezone=True), nullable=False, index=True)
    description = Column(Text, nullable=False)
    impact_assessment = Column(Text, nullable=True)
    financial_impact = Column(Numeric(15, 2), nullable=True)
    status = Column(String(50), nullable=False)  # Reported, Under Investigation, Resolved, Closed
    reported_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    risk_event = relationship("RiskEvent")
    reporter = relationship("User", foreign_keys=[reported_by])


# ============================================================================
# WORKFLOW ENGINE MODULE
# ============================================================================

class WorkflowAction(Base):
    """Workflow state transitions and actions"""
    __tablename__ = "workflow_actions"

    id = Column(Integer, primary_key=True, index=True)
    risk_register_id = Column(Integer, ForeignKey("risk_registers.id"), nullable=False)
    entity_id = Column(Integer, ForeignKey("entities.id"), nullable=False, index=True)
    from_state = Column(SQLEnum(WorkflowState), nullable=True)
    to_state = Column(SQLEnum(WorkflowState), nullable=False)
    action_type = Column(String(50), nullable=False)  # SUBMIT, APPROVE, RETURN, REJECT
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    comments = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)

    # Relationships
    risk_register = relationship("RiskRegister", back_populates="workflow_actions")
    user = relationship("User", back_populates="workflow_actions")


class WorkflowComment(Base):
    """Comments on workflow actions"""
    __tablename__ = "workflow_comments"

    id = Column(Integer, primary_key=True, index=True)
    workflow_action_id = Column(Integer, ForeignKey("workflow_actions.id"), nullable=False)
    entity_id = Column(Integer, ForeignKey("entities.id"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    comment = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    workflow_action = relationship("WorkflowAction")
    user = relationship("User")


# ============================================================================
# CONSOLIDATION MODULE
# ============================================================================

class EntityReport(Base):
    """Entity-level consolidated reports"""
    __tablename__ = "entity_reports"

    id = Column(Integer, primary_key=True, index=True)
    entity_id = Column(Integer, ForeignKey("entities.id"), nullable=False, index=True)
    report_type = Column(String(50), nullable=False)  # QUARTERLY, ANNUAL
    period_year = Column(Integer, nullable=False, index=True)
    period_quarter = Column(Integer, nullable=True, index=True)
    generated_at = Column(DateTime(timezone=True), server_default=func.now())
    generated_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    report_data = Column(Text, nullable=True)  # JSON data

    # Relationships
    entity = relationship("Entity")
    generator = relationship("User", foreign_keys=[generated_by])


class SectorReport(Base):
    """Sector-level consolidated reports"""
    __tablename__ = "sector_reports"

    id = Column(Integer, primary_key=True, index=True)
    sector = Column(String(100), nullable=False, index=True)
    report_type = Column(String(50), nullable=False)
    period_year = Column(Integer, nullable=False, index=True)
    period_quarter = Column(Integer, nullable=True, index=True)
    generated_at = Column(DateTime(timezone=True), server_default=func.now())
    generated_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    report_data = Column(Text, nullable=True)  # JSON data

    # Relationships
    generator = relationship("User", foreign_keys=[generated_by])


class NationalReport(Base):
    """National-level consolidated reports (MINECOFIN)"""
    __tablename__ = "national_reports"                                        

    id = Column(Integer, primary_key=True, index=True)
    report_type = Column(String(50), nullable=False)
    period_year = Column(Integer, nullable=False, index=True)
    period_quarter = Column(Integer, nullable=True, index=True)
    generated_at = Column(DateTime(timezone=True), server_default=func.now())
    generated_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    report_data = Column(Text, nullable=True)  # JSON data

    # Relationships
    generator = relationship("User", foreign_keys=[generated_by])
