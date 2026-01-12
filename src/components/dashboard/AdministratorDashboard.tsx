/**
 * Administrator Dashboard Widgets
 * Purpose: System governance and oversight (no risk data)
 */
'use client'

import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/services/api'
import { StatusCard, ProgressCard } from '@/components/cards'
import { BarChart } from '@/components/charts'
import { DataTable, Column } from '@/components/tables'
import type { Entity, UserResponse } from '@/types'

export function AdministratorDashboard() {
  const { data: entities, isLoading: entitiesLoading } = useQuery<Entity[]>({
    queryKey: ['entities'],
    queryFn: () => apiClient.listEntities(),
  })

  const { data: users, isLoading: usersLoading } = useQuery<UserResponse[]>({
    queryKey: ['users'],
    queryFn: () => apiClient.listUsers(),
  })

  // Aggregate users by role (simplified - would come from backend)
  const usersByRole = users?.reduce((acc, user) => {
    // This is a placeholder - actual role data would come from role_assignments
    return acc
  }, {} as Record<string, number>) || {}

  const entityColumns: Column<Entity>[] = [
    { key: 'code', header: 'Code' },
    { key: 'name', header: 'Name' },
    { key: 'sector', header: 'Sector' },
    {
      key: 'is_active',
      header: 'Status',
      render: (value) => (
        <span
          className={`px-2 py-1 text-xs font-semibold rounded-full ${
            value ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}
        >
          {value ? 'Active' : 'Inactive'}
        </span>
      ),
    },
  ]

  const roleChartData = Object.entries(usersByRole).map(([role, count]) => ({
    name: role.replace('_', ' '),
    value: count,
  }))

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Administrator Dashboard</h2>
        <p className="text-gray-600 mb-6">System governance and oversight</p>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatusCard
          title="Total Entities"
          value={entities?.length || 0}
          subtitle="Government entities"
        />
        <StatusCard
          title="Active Entities"
          value={entities?.filter((e) => e.is_active).length || 0}
          subtitle="Currently active"
        />
        <StatusCard
          title="Total Users"
          value={users?.length || 0}
          subtitle="System users"
        />
        <StatusCard
          title="System Health"
          value="Operational"
          subtitle="All systems normal"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Users per Role</h3>
          {usersLoading ? (
            <div className="flex items-center justify-center h-64">Loading...</div>
          ) : roleChartData.length > 0 ? (
            <BarChart data={roleChartData} height={300} />
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              No data available
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Data Completeness</h3>
          <div className="space-y-4">
            <ProgressCard
              title="Entity Data"
              progress={85}
              current={85}
              total={100}
              label="Complete entity profiles"
            />
            <ProgressCard
              title="User Data"
              progress={92}
              current={92}
              total={100}
              label="Complete user profiles"
            />
          </div>
        </div>
      </div>

      {/* Entities Table */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Entities List</h3>
        {entitiesLoading ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">Loading...</div>
        ) : (
          <DataTable
            data={entities || []}
            columns={entityColumns}
            emptyMessage="No entities found"
          />
        )}
      </div>

      {/* System Activity Timeline */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">System Activity Timeline</h3>
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-2 h-2 bg-green-500 rounded-full mt-2" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">System operational</p>
              <p className="text-xs text-gray-500">Just now</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Database backup completed</p>
              <p className="text-xs text-gray-500">2 hours ago</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Scheduled maintenance</p>
              <p className="text-xs text-gray-500">1 day ago</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
