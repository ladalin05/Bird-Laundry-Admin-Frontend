import { defineStore } from 'pinia'
import type { StandardEbook, StandardEbookCreatePayload, StandardEbookUpdatePayload } from '@/types'
import { api } from '@/utils/api'

interface StandardEbookState {
    standardEbooks: StandardEbook[]
    totalCount: number
    currentPage: number
    pageSize: number
    loading: boolean
    error: string | null
}

export const useStandardEbookStore = defineStore('standard-ebook', {
    state: (): StandardEbookState => ({
        standardEbooks: [],
        totalCount: 0,
        currentPage: 1,
        pageSize: 20,
        loading: true,
        error: null,
    }),

    getters: {
        allStandardEbooks: (state) => state.standardEbooks,
    },

    actions: {
        async fetchStandardEbooks(options: { page?: number, limit?: number, search?: string } = {}) {
            this.loading = true
            this.error = null
            try {
                const params = new URLSearchParams()
                if (options.page) params.append('page', options.page.toString())
                if (options.limit) params.append('limit', options.limit.toString())
                if (options.search) params.append('search', options.search)

                const url = `/api/v1/user/standard-ebook?${params.toString()}`
                const response = await api.get<{
                    status: string,
                    data: StandardEbook[],
                    pagination?: { total: number, page: number, limit: number },
                    message?: string
                }>(url)

                if (response.status === 'success') {
                    this.standardEbooks = response.data || []
                    if (response.pagination) {
                        this.totalCount = response.pagination.total
                        this.currentPage = response.pagination.page
                        this.pageSize = response.pagination.limit
                    } else {
                        this.totalCount = this.standardEbooks.length
                    }
                } else {
                    this.error = response.message || 'Failed to fetch Standard E-Books'
                    this.standardEbooks = []
                    this.totalCount = 0
                }
            } catch (error: any) {
                this.error = error.message || 'Failed to fetch Standard E-Books'
                throw error
            } finally {
                this.loading = false
            }
        },

        async createStandardEbook(payload: StandardEbookCreatePayload) {
            this.loading = true
            this.error = null
            try {
                await api.post('/api/v1/user/standard-ebook', payload)
                await this.fetchStandardEbooks({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to create Standard E-Book'
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateStandardEbook(payload: StandardEbookUpdatePayload) {
            this.loading = true
            this.error = null
            try {
                await api.put('/api/v1/user/standard-ebook', payload)
                await this.fetchStandardEbooks({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to update Standard E-Book'
                throw error
            } finally {
                this.loading = false
            }
        },

        async deleteStandardEbook(hash: string) {
            this.loading = true
            this.error = null
            try {
                await api.delete(`/api/v1/user/standard-ebook/${hash}`)
                await this.fetchStandardEbooks({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to delete Standard E-Book'
                throw error
            } finally {
                this.loading = false
            }
        }
    }
})
