import { defineStore } from 'pinia'
import { api } from '@/utils/api'

export const useStandardUnitStore = defineStore('standard-unit', {
    state: () => ({
        standardUnits: [] as any[],
        loading: false,
        totalCount: 0,
        currentPage: 1,
        pageSize: 20,
    }),
    actions: {
        async fetchStandardUnits(params: { page?: number, limit?: number, search?: string } = {}) {
            this.loading = true
            try {
                const response = await api.get<{ data: any[], pagination: any }>('/api/v1/user/standard-unit', { params })
                this.standardUnits = response.data
                // Update pagination from response meta if available
                if (response.pagination) {
                    this.totalCount = response.pagination.total
                    this.currentPage = response.pagination.page
                    this.pageSize = response.pagination.limit
                }
            } catch (error) {
                console.error('Failed to fetch standard units:', error)
            } finally {
                this.loading = false
            }
        },

        async createStandardUnit(payload: any) {
            this.loading = true
            try {
                await api.post('/api/v1/user/standard-unit', payload)
                await this.fetchStandardUnits({ page: this.currentPage, limit: this.pageSize })
            } finally {
                this.loading = false
            }
        },

        async updateStandardUnit(hash: string, payload: any) {
            this.loading = true
            try {
                await api.put(`/api/v1/user/standard-unit/${hash}`, payload)
                await this.fetchStandardUnits({ page: this.currentPage, limit: this.pageSize })
            } finally {
                this.loading = false
            }
        },

        async deleteStandardUnit(hash: string) {
            this.loading = true
            try {
                await api.delete(`/api/v1/user/standard-unit/${hash}`)
                await this.fetchStandardUnits({ page: this.currentPage, limit: this.pageSize })
            } finally {
                this.loading = false
            }
        }
    },
    getters: {
        allStandardUnits: (state) => state.standardUnits
    }
})
