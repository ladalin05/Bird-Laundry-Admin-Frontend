import { defineStore } from 'pinia'
import type { Nationality, NationalityCreatePayload, NationalityUpdatePayload } from '@/types'
import { api } from '@/utils/api'

interface NationalityState {
    nationalities: Nationality[]
    totalCount: number
    currentPage: number
    pageSize: number
    loading: boolean
    error: string | null
}

export const useNationalityStore = defineStore('nationality', {
    state: (): NationalityState => ({
        nationalities: [],
        totalCount: 0,
        currentPage: 1,
        pageSize: 20,
        loading: true,
        error: null,
    }),

    getters: {
        allNationalities: (state) => state.nationalities,
    },

    actions: {
        async fetchNationalities(options: { page?: number, limit?: number, search?: string } = {}) {
            this.loading = true
            this.error = null
            try {
                const params = new URLSearchParams()
                if (options.page) params.append('page', options.page.toString())
                if (options.limit) params.append('limit', options.limit.toString())
                if (options.search) params.append('search', options.search)

                const url = `/api/v1/user/nationality?${params.toString()}`
                const response = await api.get<{
                    status: string,
                    data: Nationality[],
                    pagination?: { total: number, page: number, limit: number },
                    message?: string
                }>(url)

                if (response.status === 'success') {
                    this.nationalities = response.data || []
                    if (response.pagination) {
                        this.totalCount = response.pagination.total
                        this.currentPage = response.pagination.page
                        this.pageSize = response.pagination.limit
                    } else {
                        this.totalCount = this.nationalities.length
                    }
                } else {
                    this.error = response.message || 'Failed to fetch nationalities'
                    this.nationalities = []
                    this.totalCount = 0
                }
            } catch (error: any) {
                this.error = error.message || 'Failed to fetch nationalities'
                throw error
            } finally {
                this.loading = false
            }
        },

        async createNationality(payload: NationalityCreatePayload, config?: object) {
            this.error = null
            try {
                await api.post('/api/v1/user/nationality', payload, config)
                await this.fetchNationalities({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to create nationality'
                throw error
            }
        },

        async updateNationality(payload: NationalityUpdatePayload, config?: object) {
            this.error = null
            try {
                await api.put('/api/v1/user/nationality', payload, config)
                await this.fetchNationalities({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to update nationality'
                throw error
            }
        },

        async deleteNationality(hash: string, config?: object) {
            this.error = null
            try {
                await api.delete(`/api/v1/user/nationality/${hash}`, config)
                await this.fetchNationalities({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to delete nationality'
                throw error
            }
        }
    }
})
