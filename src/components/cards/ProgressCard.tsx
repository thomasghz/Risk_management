/**
 * Reusable Progress Card Component
 */
'use client'

interface ProgressCardProps {
  title: string
  progress: number // 0-100
  current: number
  total: number
  label?: string
  className?: string
}

export function ProgressCard({
  title,
  progress,
  current,
  total,
  label,
  className = '',
}: ProgressCardProps) {
  const percentage = Math.min(100, Math.max(0, progress))

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-gray-700">{title}</h3>
        <span className="text-sm font-semibold text-gray-900">
          {current} / {total}
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-4 mb-2">
        <div
          className="bg-primary-600 h-4 rounded-full transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
      {label && <p className="text-xs text-gray-500">{label}</p>}
      <p className="text-lg font-bold text-gray-900 mt-2">{percentage.toFixed(1)}%</p>
    </div>
  )
}
