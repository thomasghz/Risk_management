/**
 * Risk Champion Dashboard Widgets
 * Purpose: Data entry, correction, and monitoring
 */
'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/services/api'
import { StatusCard, ProgressCard } from '@/components/cards'
import { HeatMap } from '@/components/charts'
import { DataTable, Column } from '@/components/tables'
import { CommentModal } from '@/components/modals'
import { useRiskRegisters } from '@/hooks/useDashboard'
import type { RiskRegister, WorkflowState, HeatMapCell } from '@/types'

export function RiskChampionDashboard() {
  const [selectedCell, setSelectedCell] = useState<HeatMapCell | null>(null)
  const [commentModalOpen, setCommentModalOpen] = useState(false)
  const [selectedRegister, setSelectedRegister] = useState<RiskRegister | null>(null)

  const { data: registers, isLoading } = useRiskRegisters()

  const draftCount = registers?.filter((r) => r.current_state === WorkflowState.DRAFT).length || 0
  const returnedCount =
    registers?.filter((r) => r.current_state === WorkflowState.RETURNED_FOR_CORRECTION).length || 0
  const submittedCount =
    registers?.filter((r) => r.current_state === WorkflowState.SUBMITTED_BY_CHAMPION).length || 0
  const approvedCount =
    registers?.filter((r) => r.current_state === WorkflowState.APPROVED_BY_RMC).length || 0

  const totalRegisters = registers?.length || 0
  const completedRegisters = approvedCount
  const completionPercentage = totalRegisters > 0 ? (completedRegisters / totalRegisters) * 100 : 0

  // Heat map data (would come from backend)
  const heatMapCells: HeatMapCell[] = [
    { likelihood: 1, impact: 1, count: 5, risk_level: 'VERY_LOW' as any },
    { likelihood: 2, impact: 2, count: 3, risk_level: 'LOW' as any },
    { likelihood: 3, impact: 3, count: 2, risk_level: 'MEDIUM' as any },
    { likelihood: 4, impact: 4, count: 1, risk_level: 'HIGH' as any },
    { likelihood: 5, impact: 5, count: 0, risk_level: 'VERY_HIGH' as any },
  ]

  const returnedRegisters = registers?.filter(
    (r) => r.current_state === WorkflowState.RETURNED_FOR_CORRECTION
  ) || []

  const returnedColumns: Column<RiskRegister>[] = [
    { key: 'title', header: 'Title' },
    { key: 'period_year', header: 'Year' },
    {
      key: 'current_state',
      header: 'Status',
      render: (value) => (
        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
          {value.replace('_', ' ')}
        </span>
      ),
    },
  ]

  const handleReturnedItemClick = (register: RiskRegister) => {
    // Navigate to register detail or show comments
    console.log('View register:', register.id)
  }

  const handleCommentSubmit = (comment: string) => {
    if (selectedRegister) {
      // Submit workflow action with comment
      console.log('Submit comment for register:', selectedRegister.id, comment)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Risk Champion Dashboard</h2>
        <p className="text-gray-600 mb-6">Data entry, correction, and monitoring</p>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatusCard title="Draft" value={draftCount} subtitle="In progress" />
        <StatusCard
          title="Returned for Correction"
          value={returnedCount}
          subtitle="Requires attention"
        />
        <StatusCard title="Submitted" value={submittedCount} subtitle="Awaiting review" />
        <StatusCard title="Approved" value={approvedCount} subtitle="Completed" />
      </div>

      {/* Progress Bar */}
      <ProgressCard
        title="Risk Register Completion"
        progress={completionPercentage}
        current={completedRegisters}
        total={totalRegisters}
        label="Registers approved"
      />

      {/* Heat Map */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Residual Risk Heat Map</h3>
        <HeatMap
          cells={heatMapCells}
          maxLikelihood={5}
          maxImpact={5}
          onCellClick={(cell) => {
            setSelectedCell(cell)
            console.log('Selected cell:', cell)
          }}
        />
      </div>

      {/* Returned for Correction List */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Returned for Correction ({returnedCount})
        </h3>
        {isLoading ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">Loading...</div>
        ) : (
          <DataTable
            data={returnedRegisters}
            columns={returnedColumns}
            onRowClick={handleReturnedItemClick}
            emptyMessage="No registers returned for correction"
          />
        )}
      </div>

      {/* Upcoming Deadlines */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Reporting Deadlines</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
            <div>
              <p className="text-sm font-medium text-gray-900">Q4 2024 Report</p>
              <p className="text-xs text-gray-500">Due: December 31, 2024</p>
            </div>
            <span className="text-xs font-semibold text-yellow-800">7 days left</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
            <div>
              <p className="text-sm font-medium text-gray-900">Annual Report 2024</p>
              <p className="text-xs text-gray-500">Due: January 31, 2025</p>
            </div>
            <span className="text-xs font-semibold text-green-800">38 days left</span>
          </div>
        </div>
      </div>

      <CommentModal
        isOpen={commentModalOpen}
        onClose={() => {
          setCommentModalOpen(false)
          setSelectedRegister(null)
        }}
        onSubmit={handleCommentSubmit}
        title="Add Comment for Return"
        required={true}
      />
    </div>
  )
}
