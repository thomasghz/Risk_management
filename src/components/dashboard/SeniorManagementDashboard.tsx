/**
 * Top Senior Management Dashboard Widgets
 * Purpose: Executive-level decisions
 */
'use client'

import { useState } from 'react'
import { StatusCard, ProgressCard } from '@/components/cards'
import { LineChart, DonutChart } from '@/components/charts'
import { DataTable, Column } from '@/components/tables'
import { CommentModal } from '@/components/modals'
import { apiClient } from '@/services/api'
import { useRiskRegisters } from '@/hooks/useDashboard'
import type { RiskRegister, TopRisk } from '@/types'

export function SeniorManagementDashboard() {
  const [commentModalOpen, setCommentModalOpen] = useState(false)
  const [selectedRegister, setSelectedRegister] = useState<RiskRegister | null>(null)

  const { data: registers } = useRiskRegisters()

  // Overall risk exposure
  const overallRiskExposure = 72 // Would come from backend

  // Risk exposure trend
  const exposureTrendData = [
    { month: 'Jan', exposure: 68 },
    { month: 'Feb', exposure: 70 },
    { month: 'Mar', exposure: 72 },
    { month: 'Apr', exposure: 71 },
    { month: 'May', exposure: 73 },
    { month: 'Jun', exposure: 72 },
  ]

  // Top strategic risks
  const strategicRisks: TopRisk[] = [
    {
      id: 1,
      code: 'RE-001',
      description: 'Strategic objective failure',
      residual_score: 20,
      risk_level: 'VERY_HIGH' as any,
    },
    {
      id: 2,
      code: 'RE-002',
      description: 'Regulatory compliance breach',
      residual_score: 18,
      risk_level: 'VERY_HIGH' as any,
    },
    {
      id: 3,
      code: 'RE-003',
      description: 'Financial sustainability risk',
      residual_score: 16,
      risk_level: 'HIGH' as any,
    },
  ]

  const riskColumns: Column<TopRisk>[] = [
    { key: 'code', header: 'Code' },
    { key: 'description', header: 'Description' },
    {
      key: 'residual_score',
      header: 'Score',
      render: (value) => <span className="font-semibold">{value}</span>,
    },
    {
      key: 'risk_level',
      header: 'Level',
      render: (value) => {
        const colors: Record<string, string> = {
          VERY_HIGH: 'bg-red-100 text-red-800',
          HIGH: 'bg-orange-100 text-orange-800',
        }
        return (
          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${colors[value] || ''}`}>
            {String(value).replace('_', ' ')}
          </span>
        )
      },
    },
  ]

  // Incident impact summary
  const incidentData = [
    { name: 'High Impact', value: 3, color: '#ef4444' },
    { name: 'Medium Impact', value: 8, color: '#f59e0b' },
    { name: 'Low Impact', value: 15, color: '#10b981' },
  ]

  const handleFinalApproval = async (register: RiskRegister) => {
    try {
      await apiClient.createWorkflowAction({
        risk_register_id: register.id,
        to_state: 'APPROVED_BY_TOP_MANAGEMENT' as any,
        action_type: 'approve',
      })
      window.location.reload()
    } catch (error) {
      console.error('Failed to approve:', error)
    }
  }

  const handleReturn = (register: RiskRegister) => {
    setSelectedRegister(register)
    setCommentModalOpen(true)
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
        console.error('Failed to return:', error)
      }
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Top Senior Management Dashboard</h2>
        <p className="text-gray-600 mb-6">Executive-level decisions</p>
      </div>

      {/* Overall Risk Exposure Score Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatusCard
          title="Overall Risk Exposure"
          value={overallRiskExposure}
          subtitle="Current risk score"
          trend={{
            value: 2,
            label: 'vs last month',
            isPositive: false,
          }}
        />
        <StatusCard title="Strategic Risks" value={strategicRisks.length} subtitle="Active risks" />
        <StatusCard title="Incidents" value={26} subtitle="Total incidents" />
      </div>

      {/* Risk Exposure Trend */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Risk Exposure Trend</h3>
        <LineChart
          data={exposureTrendData}
          lines={[{ dataKey: 'exposure', name: 'Risk Exposure', color: '#0ea5e9' }]}
          xAxisKey="month"
          height={300}
        />
      </div>

      {/* Top Strategic Risks */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Strategic Risks</h3>
        <DataTable data={strategicRisks} columns={riskColumns} emptyMessage="No strategic risks" />
      </div>

      {/* Incident Impact Summary */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Incident Impact Summary</h3>
        <DonutChart data={incidentData} height={300} />
      </div>

      {/* Final Approval / Return Panel */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Final Approval / Return</h3>
        <p className="text-sm text-gray-600 mb-4">
          Final review and approval of risk registers. Comments required for returns.
        </p>
        {registers && registers.length > 0 ? (
          <div className="space-y-2">
            {registers
              .filter((r) => r.current_state === 'APPROVED_BY_RMC' as any)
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
                      onClick={() => handleFinalApproval(register)}
                      className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 transition-colors"
                    >
                      Final Approve
                    </button>
                    <button
                      onClick={() => handleReturn(register)}
                      className="px-4 py-2 text-sm font-medium text-white bg-yellow-600 rounded-md hover:bg-yellow-700 transition-colors"
                    >
                      Return
                    </button>
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">No registers pending final approval</p>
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
