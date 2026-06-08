import { defineStore } from 'pinia'
import type { Unit, UnitCreatePayload, UnitUpdatePayload } from '@/types'
import { api } from '@/utils/api'

interface UnitState {
    units: Unit[]
    totalCount: number
    currentPage: number
    pageSize: number
    loading: boolean
    error: string | null
}

export const useUnitStore = defineStore('unit', {
    state: (): UnitState => ({
        units: [],
        totalCount: 0,
        currentPage: 1,
        pageSize: 20,
        loading: true,
        error: null,
    }),

    getters: {
        allUnits: (state) => state.units,
    },

    actions: {
        async fetchUnits(options: { page?: number, limit?: number, search?: string } = {}) {
            this.loading = true
            this.error = null
            try {
                const params = new URLSearchParams()
                if (options.page) params.append('page', options.page.toString())
                if (options.limit) params.append('limit', options.limit.toString())
                if (options.search) params.append('search', options.search)

                const url = `/api/v1/user/unit?${params.toString()}`
                const response = await api.get<{
                    status: string,
                    data: Unit[],
                    pagination?: { total: number, page: number, limit: number },
                    message?: string
                }>(url)

                if (response.status === 'success') {
                    this.units = response.data || []
                    if (response.pagination) {
                        this.totalCount = response.pagination.total
                        this.currentPage = response.pagination.page
                        this.pageSize = response.pagination.limit
                    } else {
                        this.totalCount = this.units.length
                    }
                } else {
                    this.error = response.message || 'Failed to fetch units'
                    this.units = []
                    this.totalCount = 0
                }
            } catch (error: any) {
                this.error = error.message || 'Failed to fetch units'
                throw error
            } finally {
                this.loading = false
            }
        },

        async createUnit(payload: UnitCreatePayload) {
            this.loading = true
            this.error = null
            try {
                await api.post('/api/v1/user/unit', payload)
                await this.fetchUnits({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to create unit'
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateUnit(payload: UnitUpdatePayload) {
            this.loading = true
            this.error = null
            try {
                await api.put('/api/v1/user/unit', payload)
                await this.fetchUnits({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to update unit'
                throw error
            } finally {
                this.loading = false
            }
        },

        async deleteUnit(hash: string) {
            this.loading = true
            this.error = null
            try {
                await api.delete(`/api/v1/user/unit/${hash}`)
                await this.fetchUnits({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to delete unit'
                throw error
            } finally {
                this.loading = false
            }
        }
    }
})
