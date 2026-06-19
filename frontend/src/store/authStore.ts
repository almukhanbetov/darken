import { create } from 'zustand'
import { adminApi } from '../api/admin'

interface AuthState {
  token: string | null
  isAuthenticated: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => void
}

export const useAuthStore = create<AuthState>()((set) => ({
  token: localStorage.getItem('admin_token'),
  isAuthenticated: !!localStorage.getItem('admin_token'),

  login: async (username, password) => {
    const token = await adminApi.login(username, password)
    localStorage.setItem('admin_token', token)
    set({ token, isAuthenticated: true })
  },

  logout: () => {
    localStorage.removeItem('admin_token')
    set({ token: null, isAuthenticated: false })
  },
}))
