import { defineStore } from 'pinia'
import type { Gender, GenderCreatePayload, GenderUpdatePayload } from '@/types'
import { api } from '@/utils/api'

interface GenderState {
    genders: Gender[]
    totalCount: number
    currentPage: number
    pageSize: number
    loading: boolean
    error: string | null
}

export const useGenderStore = defineStore('gender', {
    state: (): GenderState => ({
        genders: [],
        totalCount: 0,
        currentPage: 1,
        pageSize: 20,
        loading: true,
        error: null,
    }),

    getters: {
        allGenders: (state) => state.genders,
    },

    actions: {
        async fetchGenders(options: { page?: number, limit?: number, search?: string } = {}) {
            this.loading = true
            this.error = null
            try {
                const params = new URLSearchParams()
                if (options.page) params.append('page', options.page.toString())
                if (options.limit) params.append('limit', options.limit.toString())
                if (options.search) params.append('search', options.search)

                const url = `/api/v1/user/gender?${params.toString()}`
                const response = await api.get<{
                    status: string,
                    data: Gender[],
                    pagination?: { total: number, page: number, limit: number },
                    message?: string
                }>(url)

                if (response.status === 'success') {
                    this.genders = response.data || []
                    if (response.pagination) {
                        this.totalCount = response.pagination.total
                        this.currentPage = response.pagination.page
                        this.pageSize = response.pagination.limit
                    } else {
                        this.totalCount = this.genders.length
                    }
                } else {
                    this.error = response.message || 'Failed to fetch genders'
                    this.genders = []
                    this.totalCount = 0
                }
            } catch (error: any) {
                this.error = error.message || 'Failed to fetch genders'
                throw error
            } finally {
                this.loading = false
            }
        },

        async createGender(payload: GenderCreatePayload, config?: object) {
            this.error = null
            try {
                await api.post('/api/v1/user/gender', payload, config)
                await this.fetchGenders({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to create gender'
                throw error
            }
        },

        async updateGender(payload: GenderUpdatePayload, config?: object) {
            this.error = null
            try {
                await api.put('/api/v1/user/gender', payload, config)
                await this.fetchGenders({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to update gender'
                throw error
            }
        },

        async deleteGender(hash: string, config?: object) {
            this.error = null
            try {
                await api.delete(`/api/v1/user/gender/${hash}`, config)
                await this.fetchGenders({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to delete gender'
                throw error
            }
        }
    }
})
