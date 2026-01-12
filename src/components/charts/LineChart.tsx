/**
 * Reusable Line Chart Component
 */
'use client'

import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

export interface LineChartData {
  name: string
  [key: string]: string | number
}

interface LineChartProps {
  data: LineChartData[]
  lines: Array<{ dataKey: string; name: string; color?: string; strokeWidth?: number }>
  xAxisKey?: string
  height?: number
  showLegend?: boolean
  showGrid?: boolean
}

export function LineChart({
  data,
  lines,
  xAxisKey = 'name',
  height = 300,
  showLegend = true,
  showGrid = true,
}: LineChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsLineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" />}
        <XAxis dataKey={xAxisKey} />
        <YAxis />
        <Tooltip />
        {showLegend && <Legend />}
        {lines.map((line, index) => (
          <Line
            key={index}
            type="monotone"
            dataKey={line.dataKey}
            name={line.name}
            stroke={line.color || `#${Math.floor(Math.random() * 16777215).toString(16)}`}
            strokeWidth={line.strokeWidth || 2}
          />
        ))}
      </RechartsLineChart>
    </ResponsiveContainer>
  )
}
