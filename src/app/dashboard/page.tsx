/**
 * Role-based Dashboard Page
 * Renders different dashboards based on authenticated user role
 */
'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { DashboardLayout } from '@/components/layout'
import {
  AdministratorDashboard,
  RiskChampionDashboard,
  RiskOwnerDashboard,
  CoordinatorDashboard,
  RMCDashboard,
  SeniorManagementDashboard,
  MINECOFINDashboard,
} from '@/components/dashboard'
import { Role } from '@/types'

export default function DashboardPage() {
  const { user, isLoading, isAuthenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login')
    }
  }, [isLoading, isAuthenticated, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return null
  }

  // Determine user role from user.roles array
  // The backend should return roles in the /api/auth/me endpoint
  // For now, we'll use the first role or a default fallback
  const userRoles = user.roles || []
  const userRole = userRoles.length > 0 ? userRoles[0] : Role.RISK_CHAMPION

  const renderDashboard = () => {
    switch (userRole) {
      case Role.ADMINISTRATOR:
        return <AdministratorDashboard />
      case Role.RISK_CHAMPION:
        return <RiskChampionDashboard />
      case Role.RISK_OWNER:
        return <RiskOwnerDashboard />
      case Role.COORDINATOR:
        return <CoordinatorDashboard />
      case Role.RMC_MEMBER:
        return <RMCDashboard />
      case Role.SENIOR_MANAGEMENT:
        return <SeniorManagementDashboard />
      case Role.MINECOFIN_REVIEWER:
        return <MINECOFINDashboard />
      default:
        return (
          <div className="text-center py-12">
            <p className="text-gray-600">No dashboard available for your role.</p>
            <p className="text-sm text-gray-500 mt-2">Role: {userRole}</p>
          </div>
        )
    }
  }

  return <DashboardLayout>{renderDashboard()}</DashboardLayout>
}
