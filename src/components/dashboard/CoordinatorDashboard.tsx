/**
 * Coordinator Dashboard Widgets
 * Purpose: Consolidation and quality control
 */
'use client'

import { useState } from 'react'
import { BarChart, HeatMap } from '@/components/charts'
import { DataTable, Column } from '@/components/tables'
import type { Entity, RiskInMotion, DataQualityIssue, HeatMapCell } from '@/types'

export function CoordinatorDashboard() {
  const [selectedEntity, setSelectedEntity] = useState<number | undefined>()

  // Submission status by unit (would come from backend)
  const submissionData = [
    { unit: 'Unit A', submitted: 5, pending: 2, total: 7 },
    { unit: 'Unit B', submitted: 8, pending: 1, total: 9 },
    { unit: 'Unit C', submitted: 3, pending: 4, total: 7 },
    { unit: 'Unit D', submitted: 6, pending: 0, total: 6 },
  ]

  const submissionChartData = submissionData.map((item) => ({
    name: item.unit,
    submitted: item.submitted,
    pending: item.pending,
  }))

  // Risk in Motion exceptions
  const riskInMotion: RiskInMotion[] = [
    {
      id: 1,
      risk_event_id: 101,
      risk_code: 'RE-001',
      description: 'Critical risk exception detected',
      entity_id: 1,
      entity_name: 'Entity A',
      exception_type: 'Score Increase',
      severity: 'critical',
      detected_at: '2024-01-15T10:00:00Z',
    },
    {
      id: 2,
      risk_event_id: 102,
      risk_code: 'RE-002',
      description: 'Risk threshold exceeded',
      entity_id: 2,
      entity_name: 'Entity B',
      exception_type: 'Threshold Breach',
      severity: 'high',
      detected_at: '2024-01-14T14:30:00Z',
    },
  ]

  const riskInMotionColumns: Column<RiskInMotion>[] = [
    { key: 'risk_code', header: 'Risk Code' },
    { key: 'description', header: 'Description' },
    { key: 'entity_name', header: 'Entity' },
    { key: 'exception_type', header: 'Exception Type' },
    {
      key: 'severity',
      header: 'Severity',
      render: (value) => {
        const colors: Record<string, string> = {
          critical: 'bg-red-100 text-red-800',
          high: 'bg-orange-100 text-orange-800',
          medium: 'bg-yellow-100 text-yellow-800',
          low: 'bg-blue-100 text-blue-800',
        }
        return (
          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${colors[value] || ''}`}>
            {String(value).toUpperCase()}
          </span>
        )
      },
    },
  ]

  // Data quality issues
  const dataQualityIssues: DataQualityIssue[] = [
    {
      id: 1,
      risk_register_id: 1,
      register_title: 'Q4 2024 Register',
      issue_type: 'Missing Data',
      description: 'Risk event RE-001 missing residual impact score',
      severity: 'high',
    },
    {
      id: 2,
      risk_register_id: 2,
      register_title: 'Q3 2024 Register',
      issue_type: 'Incomplete',
      description: 'Missing risk owner assignment',
      severity: 'medium',
    },
  ]

  const qualityIssueColumns: Column<DataQualityIssue>[] = [
    { key: 'register_title', header: 'Register' },
    { key: 'issue_type', header: 'Issue Type' },
    { key: 'description', header: 'Description' },
    {
      key: 'severity',
      header: 'Severity',
      render: (value) => {
        const colors: Record<string, string> = {
          high: 'bg-red-100 text-red-800',
          medium: 'bg-yellow-100 text-yellow-800',
          low: 'bg-blue-100 text-blue-800',
        }
        return (
          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${colors[value] || ''}`}>
            {String(value).toUpperCase()}
          </span>
        )
      },
    },
  ]

  // Aggregated heat map
  const heatMapCells: HeatMapCell[] = [
    { likelihood: 1, impact: 1, count: 10, risk_level: 'VERY_LOW' as any },
    { likelihood: 2, impact: 2, count: 8, risk_level: 'LOW' as any },
    { likelihood: 3, impact: 3, count: 5, risk_level: 'MEDIUM' as any },
    { likelihood: 4, impact: 4, count: 3, risk_level: 'HIGH' as any },
    { likelihood: 5, impact: 5, count: 1, risk_level: 'VERY_HIGH' as any },
  ]

  const totalUnits = submissionData.length
  const readyUnits = submissionData.filter((u) => u.pending === 0).length
  const readinessPercentage = (readyUnits / totalUnits) * 100

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Coordinator Dashboard</h2>
        <p className="text-gray-600 mb-6">Consolidation and quality control</p>
      </div>

      {/* Submission Status Chart */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Submission Status by Unit</h3>
          <select
            value={selectedEntity || ''}
            onChange={(e) => setSelectedEntity(e.target.value ? Number(e.target.value) : undefined)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            <option value="">All Units</option>
            <option value="1">Unit A</option>
            <option value="2">Unit B</option>
            <option value="3">Unit C</option>
            <option value="4">Unit D</option>
          </select>
        </div>
        <BarChart
          data={submissionChartData}
          bars={[
            { dataKey: 'submitted', name: 'Submitted', color: '#10b981' },
            { dataKey: 'pending', name: 'Pending', color: '#f59e0b' },
          ]}
          height={300}
        />
      </div>

      {/* Risk in Motion Exceptions */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Risk-in-Motion Exceptions
          <span className="ml-2 px-2 py-1 text-xs font-semibold bg-red-100 text-red-800 rounded-full">
            {riskInMotion.length}
          </span>
        </h3>
        <DataTable
          data={riskInMotion}
          columns={riskInMotionColumns}
          emptyMessage="No exceptions detected"
        />
      </div>

      {/* Aggregated Heat Map */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Aggregated Residual Risk Heat Map (All Units)
        </h3>
        <HeatMap cells={heatMapCells} maxLikelihood={5} maxImpact={5} />
      </div>

      {/* Data Quality Issues */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Data Quality Issues</h3>
        <DataTable
          data={dataQualityIssues}
          columns={qualityIssueColumns}
          emptyMessage="No data quality issues"
        />
      </div>

      {/* Consolidation Readiness */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Consolidation Readiness</h3>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className="bg-green-600 h-4 rounded-full transition-all duration-300"
                style={{ width: `${readinessPercentage}%` }}
              />
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-gray-900">{readinessPercentage.toFixed(0)}%</p>
            <p className="text-sm text-gray-500">
              {readyUnits} of {totalUnits} units ready
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
