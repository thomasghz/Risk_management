/**
 * Role utility functions
 */
import { Role } from '@/types'

export function getUserRole(userRoles?: string[]): Role | null {
  if (!userRoles || userRoles.length === 0) return null
  // Return the first role (assuming single role per user for simplicity)
  return userRoles[0] as Role
}

export function hasRole(userRoles: string[] | undefined, role: Role): boolean {
  if (!userRoles) return false
  return userRoles.includes(role)
}
