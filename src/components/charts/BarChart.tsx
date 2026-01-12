/**
 * Reusable Bar Chart Component
 */
'use client'

import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export interface BarChartData {
  name: string
  [key: string]: string | number
}

interface BarChartProps {
  data: BarChartData[]
  dataKey?: string
  xAxisKey?: string
  bars?: Array<{ dataKey: string; name: string; color?: string }>
  height?: number
  showLegend?: boolean
  showGrid?: boolean
}

export function BarChart({
  data,
  dataKey = 'value',
  xAxisKey = 'name',
  bars = [{ dataKey, name: 'Value', color: '#0ea5e9' }],
  height = 300,
  showLegend = true,
  showGrid = true,
}: BarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsBarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" />}
        <XAxis dataKey={xAxisKey} />
        <YAxis />
        <Tooltip />
        {showLegend && <Legend />}
        {bars.map((bar, index) => (
          <Bar
            key={index}
            dataKey={bar.dataKey}
            name={bar.name}
            fill={bar.color || `#${Math.floor(Math.random() * 16777215).toString(16)}`}
          />
        ))}
      </RechartsBarChart>
    </ResponsiveContainer>
  )
}
