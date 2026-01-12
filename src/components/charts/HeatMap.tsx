/**
 * Reusable Risk Heat Map Component (Grid-based)
 */
'use client'

import { HeatMapCell, RiskLevel } from '@/types'
import { useMemo } from 'react'

interface HeatMapProps {
  cells: HeatMapCell[]
  maxLikelihood?: number
  maxImpact?: number
  onCellClick?: (cell: HeatMapCell) => void
  height?: number
}

const RISK_LEVEL_COLORS: Record<RiskLevel, string> = {
  VERY_LOW: '#d1fae5', // green-100
  LOW: '#a7f3d0', // green-200
  MEDIUM: '#fde68a', // yellow-200
  HIGH: '#fbbf24', // amber-400
  VERY_HIGH: '#ef4444', // red-500
}

const getRiskLevelColor = (likelihood: number, impact: number): RiskLevel => {
  const score = likelihood * impact
  if (score <= 4) return RiskLevel.VERY_LOW
  if (score <= 8) return RiskLevel.LOW
  if (score <= 12) return RiskLevel.MEDIUM
  if (score <= 16) return RiskLevel.HIGH
  return RiskLevel.VERY_HIGH
}

export function HeatMap({
  cells,
  maxLikelihood = 5,
  maxImpact = 5,
  onCellClick,
  height = 400,
}: HeatMapProps) {
  const gridData = useMemo(() => {
    const grid: Array<Array<HeatMapCell | null>> = []
    
    // Initialize grid
    for (let impact = maxImpact; impact >= 1; impact--) {
      const row: Array<HeatMapCell | null> = []
      for (let likelihood = 1; likelihood <= maxLikelihood; likelihood++) {
        const cell = cells.find(
          (c) => c.likelihood === likelihood && c.impact === impact
        )
        if (cell) {
          row.push(cell)
        } else {
          // Create empty cell for visualization
          row.push({
            likelihood,
            impact,
            count: 0,
            risk_level: getRiskLevelColor(likelihood, impact),
          })
        }
      }
      grid.push(row)
    }
    return grid
  }, [cells, maxLikelihood, maxImpact])

  return (
    <div className="w-full" style={{ height }}>
      <div className="grid gap-1 h-full" style={{ gridTemplateColumns: `repeat(${maxLikelihood + 1}, 1fr)` }}>
        {/* Header row */}
        <div className="font-semibold text-sm text-center flex items-center justify-center">
          Impact →
        </div>
        {Array.from({ length: maxLikelihood }, (_, i) => i + 1).map((likelihood) => (
          <div
            key={`header-${likelihood}`}
            className="font-semibold text-sm text-center flex items-center justify-center"
          >
            {likelihood}
          </div>
        ))}

        {/* Data rows */}
        {gridData.map((row, impactIndex) => (
          <>
            <div
              key={`impact-label-${impactIndex}`}
              className="font-semibold text-sm text-center flex items-center justify-center"
            >
              {maxImpact - impactIndex}
            </div>
            {row.map((cell, likelihoodIndex) => {
              if (!cell) return null
              const bgColor = RISK_LEVEL_COLORS[cell.risk_level] || '#e5e7eb'
              return (
                <div
                  key={`cell-${cell.impact}-${cell.likelihood}`}
                  className="border border-gray-300 rounded p-2 cursor-pointer hover:opacity-80 transition-opacity flex flex-col items-center justify-center text-xs"
                  style={{ backgroundColor: bgColor }}
                  onClick={() => onCellClick && cell.count > 0 && onCellClick(cell)}
                  title={`Likelihood: ${cell.likelihood}, Impact: ${cell.impact}, Count: ${cell.count}`}
                >
                  <div className="font-bold">{cell.count}</div>
                  {cell.count > 0 && (
                    <div className="text-gray-600 text-[10px] mt-1">
                      {cell.risk_level.replace('_', ' ')}
                    </div>
                  )}
                </div>
              )
            })}
          </>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-center gap-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: RISK_LEVEL_COLORS[RiskLevel.VERY_LOW] }} />
          <span>Very Low</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: RISK_LEVEL_COLORS[RiskLevel.LOW] }} />
          <span>Low</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: RISK_LEVEL_COLORS[RiskLevel.MEDIUM] }} />
          <span>Medium</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: RISK_LEVEL_COLORS[RiskLevel.HIGH] }} />
          <span>High</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: RISK_LEVEL_COLORS[RiskLevel.VERY_HIGH] }} />
          <span>Very High</span>
        </div>
      </div>
    </div>
  )
}
