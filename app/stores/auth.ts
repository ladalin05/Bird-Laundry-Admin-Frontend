import { defineStore } from 'pinia'
import type { User, LoginCredentials, AuthResponse } from '@/types'
import { api } from '@/utils/api'

interface AuthState {
    user: User | null
    token: string | null
    isAuthenticated: boolean
    loading: boolean
    error: string | null
}

export const useAuthStore = defineStore('auth', {
    state: (): AuthState => ({
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: null,
    }),

    getters: {
        currentUser: (state) => state.user,
        isLoggedIn: (state) => state.isAuthenticated && !!state.token,
        userRole: (state) => state.user?.role,
        isAdmin: (state) => state.user?.role === 'super-admin' || state.user?.role === 'admin',
        permissions: (state) => state.user?.permissions || [],
    },

    actions: {
        async login(credentials: LoginCredentials) {
            this.loading = true
            this.error = null

            try {
                // Correct endpoint for login
                const response = await api.post<{ status: string, token: string, data: { user: any } }>('/api/v1/auth/login', credentials)

                // Backend returns { status: 'success', token: '...', data: { user: { ... } } }
                const authData = response

                this.user = {
                    id: String(authData.data.user.id),
                    name: authData.data.user.name,
                    email: authData.data.user.email,
                    role: authData.data.user.role,
                    permissions: [] // Will be fetched in fetchAccess
                }
                this.token = authData.token
                this.isAuthenticated = true

                // Store token in localStorage for persistence
                if (import.meta.client) {
                    localStorage.setItem('access_token', authData.token)
                }

                // Fetch full access details (permissions)
                await this.fetchAccess()

                return authData
            } catch (error: any) {
                this.error = error.message || 'Login failed'
                throw error
            } finally {
                this.loading = false
            }
        },

        async logout() {
            try {
                // Call backend logout
                await api.post('/api/v1/auth/logout', {})
            } catch (error) {
                console.error('Logout error:', error)
            } finally {
                // Clear state
                this.user = null
                this.token = null
                this.isAuthenticated = false

                if (import.meta.client) {
                    localStorage.removeItem('access_token')
                }

                // Redirect to login
                navigateTo('/login')
            }
        },

        async fetchAccess() {
            if (!this.token) return

            try {
                // Fetch current user from /api/v1/auth/me
                const response = await api.get<{ status: string, data: { user: any } }>('/api/v1/auth/me')
                const userData = response.data.user

                // Flatten permissions from roles
                const permissions = userData.roles?.role_permissions?.map(
                    (rp: any) => rp.permissions.slug
                ) || []

                this.user = {
                    id: String(userData.id),
                    name: userData.name,
                    email: userData.email,
                    role: userData.roles?.slug,
                    permissions,
                }

                this.isAuthenticated = true
            } catch (error: any) {
                console.error("Failed to fetch access", error)
                this.logout()
            }
        },

        can(permission: string): boolean {
            if (!this.user) return false

            // Super admins have all permissions
            // if (this.user.role === 'super-admin') return true

            // Strictly check if permission exists in the user's list
            const userPermissions = this.user.permissions || []
            return userPermissions.includes(permission)
        },

        async initAuth() {
            // Check for stored token on app initialization
            if (import.meta.client) {
                const token = localStorage.getItem('access_token')
                if (token) {
                    this.token = token
                    this.isAuthenticated = true // Optimistic update to prevent login flash
                    await this.fetchAccess()
                }
            }
        },

        clearError() {
            this.error = null
        },
    },
})
