/**
 * Centralized API client with JWT authentication
 */
import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios'
import type {
  UserResponse,
  Entity,
  RiskRegister,
  RiskRegisterDetail,
  WorkflowAction,
  WorkflowActionCreate,
  DashboardSummary,
  LoginRequest,
  TokenResponse,
  HeatMapData,
} from '@/types'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

class ApiClient {
  private client: AxiosInstance

  constructor() {
    this.client = axios.create({
      baseURL: `${API_URL}/api`,
      headers: {
        'Content-Type': 'application/json',
      },
    })

    // Request interceptor to attach JWT token
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = this.getToken()
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`
        }
        return config
      },
      (error) => Promise.reject(error)
    )

    // Response interceptor to handle 401 globally
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          this.handleUnauthorized()
        }
        return Promise.reject(error)
      }
    )
  }

  private getToken(): string | null {
    if (typeof window === 'undefined') return null
    return localStorage.getItem('access_token')
  }

  private setToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('access_token', token)
    }
  }

  private removeToken(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('access_token')
    }
  }

  private handleUnauthorized(): void {
    this.removeToken()
    if (typeof window !== 'undefined') {
      window.location.href = '/login'
    }
  }

  // ============================================================================
  // AUTHENTICATION
  // ============================================================================

  async login(credentials: LoginRequest): Promise<TokenResponse> {
    const response = await this.client.post<TokenResponse>('/auth/login', credentials)
    if (response.data.access_token) {
      this.setToken(response.data.access_token)
    }
    return response.data
  }

  async getCurrentUser(): Promise<UserResponse> {
    const response = await this.client.get<UserResponse>('/auth/me')
    return response.data
  }

  logout(): void {
    this.removeToken()
  }

  // ============================================================================
  // ADMINISTRATOR ENDPOINTS
  // ============================================================================

  async listEntities(activeOnly: boolean = true): Promise<Entity[]> {
    const response = await this.client.get<Entity[]>('/admin/entities', {
      params: { active_only: activeOnly },
    })
    return response.data
  }

  async createEntity(entityData: Partial<Entity>): Promise<Entity> {
    const response = await this.client.post<Entity>('/admin/entities', entityData)
    return response.data
  }

  async listUsers(): Promise<UserResponse[]> {
    const response = await this.client.get<UserResponse[]>('/admin/users')
    return response.data
  }

  async createUser(userData: Partial<UserResponse>): Promise<UserResponse> {
    const response = await this.client.post<UserResponse>('/admin/users', userData)
    return response.data
  }

  async getUsersByRole(): Promise<Record<string, number>> {
    const users = await this.listUsers()
    const roleCounts: Record<string, number> = {}
    // This would typically come from a dedicated endpoint
    // For now, we'll need to aggregate from user data
    return roleCounts
  }

  // ============================================================================
  // RISK REGISTER ENDPOINTS
  // ============================================================================

  async listRiskRegisters(periodYear?: number): Promise<RiskRegister[]> {
    const response = await this.client.get<RiskRegister[]>('/risk-registers', {
      params: periodYear ? { period_year: periodYear } : {},
    })
    return response.data
  }

  async getRiskRegister(registerId: number): Promise<RiskRegisterDetail> {
    const response = await this.client.get<RiskRegisterDetail>(
      `/risk-registers/${registerId}`
    )
    return response.data
  }

  async createRiskRegister(registerData: Partial<RiskRegister>): Promise<RiskRegister> {
    const response = await this.client.post<RiskRegister>('/risk-registers', registerData)
    return response.data
  }

  // ============================================================================
  // WORKFLOW ENDPOINTS
  // ============================================================================

  async createWorkflowAction(actionData: WorkflowActionCreate): Promise<WorkflowAction> {
    const response = await this.client.post<WorkflowAction>('/workflow/actions', actionData)
    return response.data
  }

  async getWorkflowHistory(registerId: number): Promise<WorkflowAction[]> {
    const response = await this.client.get<WorkflowAction[]>(
      `/workflow/risk-registers/${registerId}/history`
    )
    return response.data
  }

  // ============================================================================
  // DASHBOARD ENDPOINTS
  // ============================================================================

  async getDashboardSummary(role: string): Promise<DashboardSummary> {
    // These endpoints would be implemented on the backend
    // For now, we'll construct the summary from available endpoints
    const [entities, registers] = await Promise.all([
      this.listEntities(),
      this.listRiskRegisters(),
    ])

    // Aggregate data based on role
    const summary: DashboardSummary = {
      total_entities: entities.length,
      active_entities: entities.filter((e) => e.is_active).length,
      total_risk_registers: registers.length,
      registers_by_state: this.aggregateByState(registers),
    }

    return summary
  }

  async getHeatMapData(entityId?: number): Promise<HeatMapData> {
    // This would be a dedicated endpoint on the backend
    // For now, we'll need to construct from risk registers
    const registers = await this.listRiskRegisters()
    // Aggregate heat map data from risk events
    return {
      cells: [],
      max_likelihood: 5,
      max_impact: 5,
    }
  }

  async getTopRisks(limit: number = 10): Promise<any[]> {
    // This would be a dedicated endpoint
    const registers = await this.listRiskRegisters()
    // Aggregate top risks
    return []
  }

  async getRiskInMotion(): Promise<any[]> {
    // This would be a dedicated endpoint
    return []
  }

  // ============================================================================
  // HELPER METHODS
  // ============================================================================

  private aggregateByState(
    registers: RiskRegister[]
  ): Record<string, number> {
    const counts: Record<string, number> = {}
    registers.forEach((register) => {
      const state = register.current_state
      counts[state] = (counts[state] || 0) + 1
    })
    return counts
  }
}

// Export singleton instance
export const apiClient = new ApiClient()
