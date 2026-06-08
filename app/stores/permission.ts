import { defineStore } from 'pinia'
import type { Permission, PermissionsByModule } from '@/types'
import { api } from '@/utils/api'

interface PermissionState {
    permissions: Permission[]
    totalCount: number
    currentPage: number
    pageSize: number
    loading: boolean
    error: string | null
}

export const usePermissionStore = defineStore('permission', {
    state: (): PermissionState => ({
        permissions: [],
        totalCount: 0,
        currentPage: 1,
        pageSize: 20,
        loading: true,
        error: null,
    }),

    getters: {
        allPermissions: (state) => state.permissions,

        groupedByModule: (state): PermissionsByModule => {
            const grouped: PermissionsByModule = {}
            state.permissions.forEach(permission => {
                if (!grouped[permission.module]) {
                    grouped[permission.module] = []
                }
                grouped[permission.module].push(permission)
            })
            return grouped
        },

        modules: (state): string[] => {
            const moduleSet = new Set(state.permissions.map(p => p.module))
            return Array.from(moduleSet).sort()
        }
    },

    actions: {
        async fetchPermissions(options: { page?: number, limit?: number, search?: string } = {}) {
            this.loading = true
            this.error = null
            try {
                const params = new URLSearchParams()
                if (options.page) params.append('page', options.page.toString())
                if (options.limit) params.append('limit', options.limit.toString())
                if (options.search) params.append('search', options.search)

                const url = `/api/v1/user/permission?${params.toString()}`
                const response = await api.get<{
                    status: string,
                    data: Permission[],
                    pagination?: { total: number, page: number, limit: number },
                    message?: string
                }>(url)

                if (response.status === 'success') {
                    this.permissions = response.data || []
                    if (response.pagination) {
                        this.totalCount = response.pagination.total
                        this.currentPage = response.pagination.page
                        this.pageSize = response.pagination.limit
                    } else {
                        this.totalCount = this.permissions.length
                    }
                } else {
                    this.error = response.message || 'Failed to fetch permissions'
                    this.permissions = []
                    this.totalCount = 0
                }
            } catch (error: any) {
                this.error = error.message || 'Failed to fetch permissions'
                throw error
            } finally {
                this.loading = false
            }
        }
    }
})
