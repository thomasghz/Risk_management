/**
 * RMC Dashboard Widgets
 * Purpose: Strategic risk oversight
 */
'use client'

import { useState } from 'react'
import { HeatMap, DonutChart } from '@/components/charts'
import { DataTable, Column } from '@/components/tables'
import { CommentModal } from '@/components/modals'
import { apiClient } from '@/services/api'
import { useRiskRegisters } from '@/hooks/useDashboard'
import type { RiskRegister, TopRisk, RiskInMotion, ComplianceSummary, HeatMapCell } from '@/types'

export function RMCDashboard() {
  const [commentModalOpen, setCommentModalOpen] = useState(false)
  const [selectedRegister, setSelectedRegister] = useState<RiskRegister | null>(null)
  const [actionType, setActionType] = useState<'approve' | 'return'>('approve')

  const { data: registers } = useRiskRegisters()

  // Top 10 risks
  const topRisks: TopRisk[] = [
    {
      id: 1,
      code: 'RE-001',
      description: 'Financial fraud risk',
      residual_score: 20,
      risk_level: 'VERY_HIGH' as any,
    },
    {
      id: 2,
      code: 'RE-002',
      description: 'Operational disruption',
      residual_score: 18,
      risk_level: 'VERY_HIGH' as any,
    },
    {
      id: 3,
      code: 'RE-003',
      description: 'Compliance violation',
      residual_score: 16,
      risk_level: 'HIGH' as any,
    },
    {
      id: 4,
      code: 'RE-004',
      description: 'Cybersecurity breach',
      residual_score: 15,
      risk_level: 'HIGH' as any,
    },
    {
      id: 5,
      code: 'RE-005',
      description: 'Reputation damage',
      residual_score: 14,
      risk_level: 'HIGH' as any,
    },
  ]

  const riskColumns: Column<TopRisk>[] = [
    { key: 'code', header: 'Code' },
    { key: 'description', header: 'Description' },
    {
      key: 'residual_score',
      header: 'Residual Score',
      render: (value) => <span className="font-semibold">{value}</span>,
    },
    {
      key: 'risk_level',
      header: 'Risk Level',
      render: (value) => {
        const colors: Record<string, string> = {
          VERY_HIGH: 'bg-red-100 text-red-800',
          HIGH: 'bg-orange-100 text-orange-800',
          MEDIUM: 'bg-yellow-100 text-yellow-800',
        }
        return (
          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${colors[value] || ''}`}>
            {String(value).replace('_', ' ')}
          </span>
        )
      },
    },
  ]

  // Critical Risk in Motion
  const criticalRiskInMotion: RiskInMotion[] = [
    {
      id: 1,
      risk_event_id: 101,
      risk_code: 'RE-001',
      description: 'Critical risk exception - immediate attention required',
      entity_id: 1,
      entity_name: 'Entity A',
      exception_type: 'Score Increase',
      severity: 'critical',
      detected_at: '2024-01-15T10:00:00Z',
    },
  ]

  const riskInMotionColumns: Column<RiskInMotion>[] = [
    { key: 'risk_code', header: 'Risk Code' },
    { key: 'description', header: 'Description' },
    { key: 'entity_name', header: 'Entity' },
    {
      key: 'severity',
      header: 'Severity',
      render: (value) => (
        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
          {String(value).toUpperCase()}
        </span>
      ),
    },
  ]

  // Entity-wide heat map
  const heatMapCells: HeatMapCell[] = [
    { likelihood: 1, impact: 1, count: 15, risk_level: 'VERY_LOW' as any },
    { likelihood: 2, impact: 2, count: 12, risk_level: 'LOW' as any },
    { likelihood: 3, impact: 3, count: 8, risk_level: 'MEDIUM' as any },
    { likelihood: 4, impact: 4, count: 5, risk_level: 'HIGH' as any },
    { likelihood: 5, impact: 5, count: 2, risk_level: 'VERY_HIGH' as any },
  ]

  // Compliance status
  const complianceData = [
    { name: 'Compliant', value: 60, color: '#10b981' },
    { name: 'Non-Compliant', value: 20, color: '#ef4444' },
    { name: 'Partially Compliant', value: 15, color: '#f59e0b' },
    { name: 'Not Applicable', value: 5, color: '#6b7280' },
  ]

  const handleAction = (register: RiskRegister, type: 'approve' | 'return') => {
    setSelectedRegister(register)
    setActionType(type)
    if (type === 'return') {
      setCommentModalOpen(true)
    } else {
      handleApprove(register)
    }
  }

  const handleApprove = async (register: RiskRegister) => {
    try {
      await apiClient.createWorkflowAction({
        risk_register_id: register.id,
        to_state: 'APPROVED_BY_RMC' as any,
        action_type: 'approve',
      })
      window.location.reload()
    } catch (error) {
      console.error('Failed to approve:', error)
    }
  }

  const handleCommentSubmit = async (comment: string) => {
    if (selectedRegister) {
      try {
        await apiClient.createWorkflowAction({
          risk_register_id: selectedRegister.id,
          to_state: 'RETURNED_FOR_CORRECTION' as any,
          action_type: 'return',
          comments: comment,
        })
        window.location.reload()
      } catch (error) {
        console.error('Failed to return for correction:', error)
      }
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">RMC Dashboard</h2>
        <p className="text-gray-600 mb-6">Strategic risk oversight</p>
      </div>

      {/* Entity-wide Heat Map */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Entity-wide Residual Risk Heat Map
        </h3>
        <HeatMap cells={heatMapCells} maxLikelihood={5} maxImpact={5} />
      </div>

      {/* Top 10 Risks */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Top 10 Risks</h3>
        <DataTable data={topRisks} columns={riskColumns} emptyMessage="No risks found" />
      </div>

      {/* Critical Risk in Motion */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Critical Risk-in-Motion
          <span className="ml-2 px-2 py-1 text-xs font-semibold bg-red-100 text-red-800 rounded-full">
            {criticalRiskInMotion.length}
          </span>
        </h3>
        <DataTable
          data={criticalRiskInMotion}
          columns={riskInMotionColumns}
          emptyMessage="No critical risks in motion"
        />
      </div>

      {/* Compliance Status */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Compliance Status Summary</h3>
        <DonutChart data={complianceData} height={300} />
      </div>

      {/* Approve / Return Panel */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Approve / Return for Correction</h3>
        <p className="text-sm text-gray-600 mb-4">
          Review and take action on risk registers. Comments are required for returns.
        </p>
        {registers && registers.length > 0 ? (
          <div className="space-y-2">
            {registers
              .filter((r) => r.current_state === 'REVIEWED_BY_RMC' as any)
              .slice(0, 5)
              .map((register) => (
                <div
                  key={register.id}
                  className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">{register.title}</p>
                    <p className="text-xs text-gray-500">Year: {register.period_year}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAction(register, 'approve')}
                      className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 transition-colors"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleAction(register, 'return')}
                      className="px-4 py-2 text-sm font-medium text-white bg-yellow-600 rounded-md hover:bg-yellow-700 transition-colors"
                    >
                      Return
                    </button>
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">No registers pending review</p>
        )}
      </div>

      <CommentModal
        isOpen={commentModalOpen}
        onClose={() => {
          setCommentModalOpen(false)
          setSelectedRegister(null)
        }}
        onSubmit={handleCommentSubmit}
        title="Return for Correction - Comment Required"
        required={true}
      />
    </div>
  )
}
