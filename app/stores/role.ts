import { defineStore } from 'pinia'
import type { Role, RoleCreatePayload, RoleUpdatePayload, RolePermissionsPayload } from '@/types'
import { api } from '@/utils/api'

interface RoleState {
    roles: Role[]
    totalCount: number
    currentPage: number
    pageSize: number
    currentRole: Role | null
    loading: boolean
    error: string | null
}

export const useRoleStore = defineStore('role', {
    state: (): RoleState => ({
        roles: [],
        totalCount: 0,
        currentPage: 1,
        pageSize: 20,
        currentRole: null,
        loading: true,
        error: null,
    }),

    getters: {
        allRoles: (state) => state.roles,
    },

    actions: {
        async fetchRoles(options: { page?: number, limit?: number, search?: string } = {}) {
            this.loading = true
            this.error = null
            try {
                const params = new URLSearchParams()
                if (options.page) params.append('page', options.page.toString())
                if (options.limit) params.append('limit', options.limit.toString())
                if (options.search) params.append('search', options.search)

                const url = `/api/v1/roles?${params.toString()}`
                const response = await api.get<{
                    status: string,
                    data: Role[],
                    pagination?: { total: number, page: number, limit: number },
                    message?: string
                }>(url)

                if (response.status === 'success') {
                    this.roles = response.data || []
                    if (response.pagination) {
                        this.totalCount = response.pagination.total
                        this.currentPage = response.pagination.page
                        this.pageSize = response.pagination.limit
                    } else {
                        this.totalCount = this.roles.length
                    }
                } else {
                    this.error = response.message || 'Failed to fetch roles'
                    this.roles = []
                    this.totalCount = 0
                }
            } catch (error: any) {
                this.error = error.message || 'Failed to fetch roles'
                throw error
            } finally {
                this.loading = false
            }
        },

        async fetchRole(id: string) {
            this.loading = true
            this.error = null
            try {
                const response = await api.get<{ status: string, data: Role, message?: string }>(`/api/v1/roles/${id}`)
                if (response.status === 'success') {
                    this.currentRole = response.data
                    return response.data
                } else {
                    this.error = response.message || 'Failed to fetch role'
                    return null
                }
            } catch (error: any) {
                this.error = error.message || 'Failed to fetch role'
                throw error
            } finally {
                this.loading = false
            }
        },

        async createRole(payload: RoleCreatePayload) {
            this.loading = true
            this.error = null
            try {
                await api.post('/api/v1/user/role', payload)
                await this.fetchRoles({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to create role'
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateRole(payload: RoleUpdatePayload) {
            this.loading = true
            this.error = null
            try {
                await api.put('/api/v1/user/role', payload)
                await this.fetchRoles({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to update role'
                throw error
            } finally {
                this.loading = false
            }
        },

        async deleteRole(id: string) {
            this.loading = true
            this.error = null
            try {
                await api.delete(`/api/v1/roles/${id}`)
                await this.fetchRoles({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to delete role'
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateRolePermissions(id: string, payload: RolePermissionsPayload) {
            this.loading = true
            this.error = null
            try {
                await api.put(`/api/v1/roles/${id}/permissions`, payload)
                // Don't refetch - let the component handle the state
            } catch (error: any) {
                this.error = error.message || 'Failed to update role permissions'
                throw error
            } finally {
                this.loading = false
            }
        }
    }
})
