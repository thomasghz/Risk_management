/**
 * Risk Owner Dashboard Widgets
 * Purpose: Risk accountability and treatment decisions
 */
'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/services/api'
import { StatusCard, ProgressCard } from '@/components/cards'
import { LineChart, DonutChart } from '@/components/charts'
import { DataTable, Column } from '@/components/tables'
import { CommentModal } from '@/components/modals'
import { useRiskRegisters } from '@/hooks/useDashboard'
import type { RiskRegister, TopRisk } from '@/types'

export function RiskOwnerDashboard() {
  const [commentModalOpen, setCommentModalOpen] = useState(false)
  const [selectedRegister, setSelectedRegister] = useState<RiskRegister | null>(null)

  const { data: registers } = useRiskRegisters()

  // Top risks data (would come from backend)
  const topRisks: TopRisk[] = [
    {
      id: 1,
      code: 'RE-001',
      description: 'Financial fraud risk',
      residual_score: 18,
      risk_level: 'VERY_HIGH' as any,
      trend: 'up',
    },
    {
      id: 2,
      code: 'RE-002',
      description: 'Operational disruption',
      residual_score: 15,
      risk_level: 'HIGH' as any,
      trend: 'stable',
    },
    {
      id: 3,
      code: 'RE-003',
      description: 'Compliance violation',
      residual_score: 12,
      risk_level: 'MEDIUM' as any,
      trend: 'down',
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
      render: (value) => (
        <span
          className={`px-2 py-1 text-xs font-semibold rounded-full ${
            value === 'VERY_HIGH'
              ? 'bg-red-100 text-red-800'
              : value === 'HIGH'
              ? 'bg-orange-100 text-orange-800'
              : 'bg-yellow-100 text-yellow-800'
          }`}
        >
          {String(value).replace('_', ' ')}
        </span>
      ),
    },
    {
      key: 'trend',
      header: 'Trend',
      render: (value) => {
        if (value === 'up') return <span className="text-red-600">↑</span>
        if (value === 'down') return <span className="text-green-600">↓</span>
        return <span className="text-gray-600">→</span>
      },
    },
  ]

  // Inherent vs Residual risk over time
  const riskTrendData = [
    { month: 'Jan', inherent: 20, residual: 15 },
    { month: 'Feb', inherent: 22, residual: 16 },
    { month: 'Mar', inherent: 21, residual: 15 },
    { month: 'Apr', inherent: 23, residual: 17 },
    { month: 'May', inherent: 20, residual: 14 },
    { month: 'Jun', inherent: 19, residual: 13 },
  ]

  // Treatment decisions
  const treatmentData = [
    { name: 'Treat', value: 45, color: '#0ea5e9' },
    { name: 'Accept', value: 30, color: '#10b981' },
    { name: 'Transfer', value: 15, color: '#f59e0b' },
    { name: 'Avoid', value: 10, color: '#ef4444' },
  ]

  const handleReturnForCorrection = (register: RiskRegister) => {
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
        // Refresh data
        window.location.reload()
      } catch (error) {
        console.error('Failed to return for correction:', error)
      }
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Risk Owner Dashboard</h2>
        <p className="text-gray-600 mb-6">Risk accountability and treatment decisions</p>
      </div>

      {/* Top Residual Risks Table */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Residual Risks</h3>
        <DataTable data={topRisks} columns={riskColumns} emptyMessage="No risks found" />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Inherent vs Residual Risk Over Time
          </h3>
          <LineChart
            data={riskTrendData}
            lines={[
              { dataKey: 'inherent', name: 'Inherent Risk', color: '#ef4444' },
              { dataKey: 'residual', name: 'Residual Risk', color: '#0ea5e9' },
            ]}
            xAxisKey="month"
            height={300}
          />
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Treatment Decisions Distribution
          </h3>
          <DonutChart data={treatmentData} height={300} />
        </div>
      </div>

      {/* Treatment Progress */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ProgressCard
          title="Treatment Plan 1"
          progress={75}
          current={15}
          total={20}
          label="Mitigation actions completed"
        />
        <ProgressCard
          title="Treatment Plan 2"
          progress={60}
          current={12}
          total={20}
          label="Mitigation actions completed"
        />
      </div>

      {/* Action Panel */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Return for Correction</h3>
        <p className="text-sm text-gray-600 mb-4">
          Select a risk register to return for correction. A comment is required.
        </p>
        {registers && registers.length > 0 ? (
          <div className="space-y-2">
            {registers.slice(0, 3).map((register) => (
              <div
                key={register.id}
                className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">{register.title}</p>
                  <p className="text-xs text-gray-500">Year: {register.period_year}</p>
                </div>
                <button
                  onClick={() => handleReturnForCorrection(register)}
                  className="px-4 py-2 text-sm font-medium text-white bg-yellow-600 rounded-md hover:bg-yellow-700 transition-colors"
                >
                  Return for Correction
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">No registers available</p>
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
