/**
 * Authentication hook
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/services/api'
import type { UserResponse, LoginRequest } from '@/types'
import { useRouter } from 'next/navigation'

export function useAuth() {
  const router = useRouter()
  const queryClient = useQueryClient()

  const { data: user, isLoading } = useQuery<UserResponse>({
    queryKey: ['auth', 'me'],
    queryFn: () => apiClient.getCurrentUser(),
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })

  const loginMutation = useMutation({
    mutationFn: (credentials: LoginRequest) => apiClient.login(credentials),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth'] })
      router.push('/dashboard')
    },
  })

  const logout = () => {
    apiClient.logout()
    queryClient.clear()
    router.push('/login')
  }

  return {
    user,
    isLoading,
    login: loginMutation.mutate,
    logout,
    isAuthenticated: !!user,
  }
}
