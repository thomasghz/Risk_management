/**
 * Type definitions matching backend schemas
 */

// Enums
export enum WorkflowState {
  DRAFT = 'DRAFT',
  SUBMITTED_BY_CHAMPION = 'SUBMITTED_BY_CHAMPION',
  REVIEWED_BY_OWNER = 'REVIEWED_BY_OWNER',
  CONSOLIDATED_BY_COORDINATOR = 'CONSOLIDATED_BY_COORDINATOR',
  REVIEWED_BY_RMC = 'REVIEWED_BY_RMC',
  APPROVED_BY_RMC = 'APPROVED_BY_RMC',
  APPROVED_BY_TOP_MANAGEMENT = 'APPROVED_BY_TOP_MANAGEMENT',
  RETURNED_FOR_CORRECTION = 'RETURNED_FOR_CORRECTION',
}

export enum Role {
  ADMINISTRATOR = 'ADMINISTRATOR',
  RISK_CHAMPION = 'RISK_CHAMPION',
  RISK_OWNER = 'RISK_OWNER',
  COORDINATOR = 'COORDINATOR',
  RMC_MEMBER = 'RMC_MEMBER',
  SENIOR_MANAGEMENT = 'SENIOR_MANAGEMENT',
  MINECOFIN_REVIEWER = 'MINECOFIN_REVIEWER',
}

export enum RiskLevel {
  VERY_LOW = 'VERY_LOW',
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  VERY_HIGH = 'VERY_HIGH',
}

export enum ComplianceStatus {
  COMPLIANT = 'COMPLIANT',
  NON_COMPLIANT = 'NON_COMPLIANT',
  PARTIALLY_COMPLIANT = 'PARTIALLY_COMPLIANT',
  NOT_APPLICABLE = 'NOT_APPLICABLE',
}

// Entity
export interface Entity {
  id: number
  code: string
  name: string
  parent_entity_id?: number
  sector?: string
  is_active: boolean
  created_at: string
  updated_at?: string
}

// User
export interface User {
  id: number
  username: string
  email: string
  full_name: string
  entity_id?: number
  is_active: boolean
  created_at: string
  updated_at?: string
  roles?: Role[] // User's active roles
}

export interface UserResponse extends User {}

// Risk Register
export interface RiskRegister {
  id: number
  entity_id: number
  period_year: number
  period_quarter?: number
  title: string
  current_state: WorkflowState
  created_by: number
  created_at: string
  updated_at?: string
}

export interface RiskRegisterDetail extends RiskRegister {
  objectives: Objective[]
  risk_events: RiskEvent[]
}

// Objective
export interface Objective {
  id: number
  risk_register_id: number
  entity_id: number
  code: string
  description: string
  priority?: number
}

// Critical Success Factor
export interface CriticalSuccessFactor {
  id: number
  objective_id: number
  entity_id: number
  code: string
  description: string
}

// Risk Source
export interface RiskSource {
  id: number
  entity_id: number
  code: string
  name: string
  description?: string
}

// Risk Event
export interface RiskEvent {
  id: number
  risk_register_id: number
  critical_success_factor_id?: number
  entity_id: number
  code: string
  description: string
  risk_source_id?: number
  inherent_likelihood?: number
  inherent_impact?: number
  inherent_risk_score?: number
  residual_likelihood?: number
  residual_impact?: number
  residual_risk_score?: number
  risk_owner_id?: number
}

// Risk Score
export interface RiskScore {
  risk_event_id: number
  inherent_score: number
  residual_score: number
  risk_level: RiskLevel
  calculated_at: string
}

// Workflow
export interface WorkflowAction {
  id: number
  risk_register_id: number
  entity_id: number
  from_state?: WorkflowState
  to_state: WorkflowState
  action_type: string
  user_id: number
  comments?: string
  created_at: string
}

export interface WorkflowActionCreate {
  risk_register_id: number
  to_state: WorkflowState
  action_type: string
  comments?: string
}

// Dashboard Summary
export interface DashboardSummary {
  total_entities?: number
  active_entities?: number
  total_users?: number
  users_by_role?: Record<string, number>
  total_risk_registers?: number
  registers_by_state?: Record<WorkflowState, number>
  completion_percentage?: number
  upcoming_deadlines?: Deadline[]
  top_risks?: TopRisk[]
  risk_in_motion?: RiskInMotion[]
  data_quality_issues?: DataQualityIssue[]
  compliance_summary?: ComplianceSummary
  national_metrics?: NationalMetrics
}

export interface Deadline {
  id: number
  title: string
  due_date: string
  entity_id: number
  entity_name: string
}

export interface TopRisk {
  id: number
  code: string
  description: string
  residual_score: number
  risk_level: RiskLevel
  trend?: 'up' | 'down' | 'stable'
  entity_id?: number
  entity_name?: string
}

export interface RiskInMotion {
  id: number
  risk_event_id: number
  risk_code: string
  description: string
  entity_id: number
  entity_name: string
  exception_type: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  detected_at: string
}

export interface DataQualityIssue {
  id: number
  risk_register_id: number
  register_title: string
  issue_type: string
  description: string
  severity: 'low' | 'medium' | 'high'
}

export interface ComplianceSummary {
  compliant: number
  non_compliant: number
  partially_compliant: number
  not_applicable: number
}

export interface NationalMetrics {
  total_entities: number
  submitted_entities: number
  pending_entities: number
  sector_breakdown: Record<string, number>
}

// Heat Map
export interface HeatMapCell {
  likelihood: number
  impact: number
  count: number
  risk_events?: RiskEvent[]
  risk_level: RiskLevel
}

export interface HeatMapData {
  cells: HeatMapCell[]
  max_likelihood: number
  max_impact: number
}

// API Response Types
export interface ApiResponse<T> {
  data: T
  message?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  pages: number
}

// Auth
export interface LoginRequest {
  username: string
  password: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
  user: UserResponse
}
