/**
 * Dashboard data hooks
 */
import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/services/api'
import type { DashboardSummary, HeatMapData, RiskRegister, Entity } from '@/types'

export function useDashboardSummary(role: string) {
  return useQuery<DashboardSummary>({
    queryKey: ['dashboard', 'summary', role],
    queryFn: () => apiClient.getDashboardSummary(role),
    staleTime: 30 * 1000, // 30 seconds
  })
}

export function useHeatMapData(entityId?: number) {
  return useQuery<HeatMapData>({
    queryKey: ['dashboard', 'heatmap', entityId],
    queryFn: () => apiClient.getHeatMapData(entityId),
    staleTime: 60 * 1000, // 1 minute
  })
}

export function useRiskRegisters(periodYear?: number) {
  return useQuery<RiskRegister[]>({
    queryKey: ['risk-registers', periodYear],
    queryFn: () => apiClient.listRiskRegisters(periodYear),
    staleTime: 60 * 1000,
  })
}

export function useEntities() {
  return useQuery<Entity[]>({
    queryKey: ['entities'],
    queryFn: () => apiClient.listEntities(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}
