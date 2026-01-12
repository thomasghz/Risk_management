/**
 * Application constants
 */

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export const RISK_LEVEL_COLORS = {
  VERY_LOW: '#d1fae5',
  LOW: '#a7f3d0',
  MEDIUM: '#fde68a',
  HIGH: '#fbbf24',
  VERY_HIGH: '#ef4444',
} as const

export const SEVERITY_COLORS = {
  critical: 'bg-red-100 text-red-800',
  high: 'bg-orange-100 text-orange-800',
  medium: 'bg-yellow-100 text-yellow-800',
  low: 'bg-blue-100 text-blue-800',
} as const
