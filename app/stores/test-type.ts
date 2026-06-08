import { defineStore } from 'pinia'
import type { TestType, TestTypeCreatePayload, TestTypeUpdatePayload } from '@/types'
import { api } from '@/utils/api'

interface TestTypeState {
    testTypes: TestType[]
    totalCount: number
    currentPage: number
    pageSize: number
    loading: boolean
    error: string | null
}

export const useTestTypeStore = defineStore('test-type', {
    state: (): TestTypeState => ({
        testTypes: [],
        totalCount: 0,
        currentPage: 1,
        pageSize: 20,
        loading: true,
        error: null,
    }),

    getters: {
        allTestTypes: (state) => state.testTypes,
    },

    actions: {
        async fetchTestTypes(options: { page?: number, limit?: number, search?: string } = {}) {
            this.loading = true
            this.error = null
            try {
                const params = new URLSearchParams()
                if (options.page) params.append('page', options.page.toString())
                if (options.limit) params.append('limit', options.limit.toString())
                if (options.search) params.append('search', options.search)

                const url = `/api/v1/user/test-type?${params.toString()}`
                const response = await api.get<{
                    status: string,
                    data: TestType[],
                    pagination?: { total: number, page: number, limit: number },
                    message?: string
                }>(url)

                if (response.status === 'success') {
                    this.testTypes = response.data || []
                    if (response.pagination) {
                        this.totalCount = response.pagination.total
                        this.currentPage = response.pagination.page
                        this.pageSize = response.pagination.limit
                    } else {
                        this.totalCount = this.testTypes.length
                    }
                } else {
                    this.error = response.message || 'Failed to fetch test types'
                    this.testTypes = []
                    this.totalCount = 0
                }
            } catch (error: any) {
                this.error = error.message || 'Failed to fetch test types'
                throw error
            } finally {
                this.loading = false
            }
        },

        async createTestType(payload: TestTypeCreatePayload) {
            this.loading = true
            this.error = null
            try {
                await api.post('/api/v1/user/test-type', payload)
                await this.fetchTestTypes({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to create test type'
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateTestType(payload: TestTypeUpdatePayload) {
            this.loading = true
            this.error = null
            try {
                await api.put('/api/v1/user/test-type', payload)
                await this.fetchTestTypes({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to update test type'
                throw error
            } finally {
                this.loading = false
            }
        },

        async deleteTestType(hash: string) {
            this.loading = true
            this.error = null
            try {
                await api.delete(`/api/v1/user/test-type/${hash}`)
                await this.fetchTestTypes({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to delete test type'
                throw error
            } finally {
                this.loading = false
            }
        }
    }
})
