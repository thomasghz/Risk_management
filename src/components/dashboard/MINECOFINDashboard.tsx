/**
 * MINECOFIN (National) Dashboard Widgets
 * Purpose: National risk oversight and consolidation
 */
'use client'

import { useState } from 'react'
import { HeatMap, BarChart } from '@/components/charts'
import { DataTable, Column } from '@/components/tables'
import type { Entity, TopRisk, RiskInMotion, HeatMapCell } from '@/types'

export function MINECOFINDashboard() {
  const [selectedEntity, setSelectedEntity] = useState<number | undefined>()
  const [selectedSector, setSelectedSector] = useState<string>('')

  // Top risks per entity
  const topRisksPerEntity: (TopRisk & { entity_name: string })[] = [
    {
      id: 1,
      code: 'RE-001',
      description: 'Financial fraud risk',
      residual_score: 20,
      risk_level: 'VERY_HIGH' as any,
      entity_name: 'Entity A',
    },
    {
      id: 2,
      code: 'RE-002',
      description: 'Operational disruption',
      residual_score: 18,
      risk_level: 'VERY_HIGH' as any,
      entity_name: 'Entity B',
    },
    {
      id: 3,
      code: 'RE-003',
      description: 'Compliance violation',
      residual_score: 16,
      risk_level: 'HIGH' as any,
      entity_name: 'Entity C',
    },
  ]

  const riskColumns: Column<TopRisk & { entity_name: string }>[] = [
    { key: 'entity_name', header: 'Entity' },
    { key: 'code', header: 'Risk Code' },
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

  // Sector exposure
  const sectorData = [
    { sector: 'Finance', exposure: 45, risks: 12 },
    { sector: 'Health', exposure: 38, risks: 10 },
    { sector: 'Education', exposure: 32, risks: 8 },
    { sector: 'Infrastructure', exposure: 28, risks: 7 },
  ]

  const sectorChartData = sectorData.map((item) => ({
    name: item.sector,
    exposure: item.exposure,
    risks: item.risks,
  }))

  // National Risk in Motion
  const nationalRiskInMotion: RiskInMotion[] = [
    {
      id: 1,
      risk_event_id: 101,
      risk_code: 'RE-001',
      description: 'National-level risk exception',
      entity_id: 1,
      entity_name: 'Entity A',
      exception_type: 'Cross-Entity Impact',
      severity: 'critical',
      detected_at: '2024-01-15T10:00:00Z',
    },
    {
      id: 2,
      risk_event_id: 102,
      risk_code: 'RE-002',
      description: 'Sector-wide compliance issue',
      entity_id: 2,
      entity_name: 'Entity B',
      exception_type: 'Sector Risk',
      severity: 'high',
      detected_at: '2024-01-14T14:30:00Z',
    },
  ]

  const riskInMotionColumns: Column<RiskInMotion>[] = [
    { key: 'entity_name', header: 'Entity' },
    { key: 'risk_code', header: 'Risk Code' },
    { key: 'description', header: 'Description' },
    { key: 'exception_type', header: 'Exception Type' },
    {
      key: 'severity',
      header: 'Severity',
      render: (value) => {
        const colors: Record<string, string> = {
          critical: 'bg-red-100 text-red-800',
          high: 'bg-orange-100 text-orange-800',
          medium: 'bg-yellow-100 text-yellow-800',
        }
        return (
          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${colors[value] || ''}`}>
            {String(value).toUpperCase()}
          </span>
        )
      },
    },
  ]

  // National heat map
  const heatMapCells: HeatMapCell[] = [
    { likelihood: 1, impact: 1, count: 50, risk_level: 'VERY_LOW' as any },
    { likelihood: 2, impact: 2, count: 40, risk_level: 'LOW' as any },
    { likelihood: 3, impact: 3, count: 30, risk_level: 'MEDIUM' as any },
    { likelihood: 4, impact: 4, count: 20, risk_level: 'HIGH' as any },
    { likelihood: 5, impact: 5, count: 10, risk_level: 'VERY_HIGH' as any },
  ]

  // Submission compliance
  const totalEntities = 25
  const submittedEntities = 20
  const pendingEntities = 5
  const compliancePercentage = (submittedEntities / totalEntities) * 100

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">MINECOFIN Dashboard</h2>
        <p className="text-gray-600 mb-6">National risk oversight and consolidation</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Entity</label>
            <select
              value={selectedEntity || ''}
              onChange={(e) => setSelectedEntity(e.target.value ? Number(e.target.value) : undefined)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            >
              <option value="">All Entities</option>
              <option value="1">Entity A</option>
              <option value="2">Entity B</option>
              <option value="3">Entity C</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Sector</label>
            <select
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            >
              <option value="">All Sectors</option>
              <option value="Finance">Finance</option>
              <option value="Health">Health</option>
              <option value="Education">Education</option>
              <option value="Infrastructure">Infrastructure</option>
            </select>
          </div>
        </div>
      </div>

      {/* National Heat Map */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">National Residual Risk Heat Map</h3>
        <HeatMap cells={heatMapCells} maxLikelihood={5} maxImpact={5} />
      </div>

      {/* Top Risks per Entity */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Risks per Entity</h3>
        <DataTable
          data={topRisksPerEntity}
          columns={riskColumns}
          emptyMessage="No risks found"
        />
      </div>

      {/* Sector Exposure */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Sector Exposure</h3>
        <BarChart
          data={sectorChartData}
          bars={[
            { dataKey: 'exposure', name: 'Exposure', color: '#0ea5e9' },
            { dataKey: 'risks', name: 'Risks', color: '#10b981' },
          ]}
          xAxisKey="name"
          height={300}
        />
      </div>

      {/* National Risk in Motion */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          National Risk-in-Motion Exceptions
          <span className="ml-2 px-2 py-1 text-xs font-semibold bg-red-100 text-red-800 rounded-full">
            {nationalRiskInMotion.length}
          </span>
        </h3>
        <DataTable
          data={nationalRiskInMotion}
          columns={riskInMotionColumns}
          emptyMessage="No exceptions detected"
        />
      </div>

      {/* Submission Compliance Tracker */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Submission Compliance Tracker</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">Total Entities</p>
              <p className="text-2xl font-bold text-gray-900">{totalEntities}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">Submitted</p>
              <p className="text-2xl font-bold text-green-600">{submittedEntities}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{pendingEntities}</p>
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div
              className="bg-green-600 h-4 rounded-full transition-all duration-300"
              style={{ width: `${compliancePercentage}%` }}
            />
          </div>
          <p className="text-sm text-gray-600 text-center">
            {compliancePercentage.toFixed(1)}% compliance rate
          </p>
        </div>
      </div>
    </div>
  )
}
