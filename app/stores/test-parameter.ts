import { defineStore } from 'pinia'
import type { TestParameter, TestParameterCreatePayload, TestParameterUpdatePayload } from '@/types'
import { api } from '@/utils/api'

interface TestParameterState {
    testParameters: TestParameter[]
    totalCount: number
    currentPage: number
    pageSize: number
    loading: boolean
    error: string | null
}

export const useTestParameterStore = defineStore('test-parameter', {
    state: (): TestParameterState => ({
        testParameters: [],
        totalCount: 0,
        currentPage: 1,
        pageSize: 20,
        loading: true,
        error: null,
    }),

    getters: {
        allTestParameters: (state) => state.testParameters,
    },

    actions: {
        async fetchTestParameters(options: { type_id?: number, page?: number, limit?: number, search?: string } = {}) {
            this.loading = true
            this.error = null
            try {
                const params = new URLSearchParams()
                if (options.type_id) params.append('type_id', options.type_id.toString())
                if (options.page) params.append('page', options.page.toString())
                if (options.limit) params.append('limit', options.limit.toString())
                if (options.search) params.append('search', options.search)

                const url = `/api/v1/user/test-parameter?${params.toString()}`
                const response = await api.get<{
                    status: string,
                    data: TestParameter[],
                    pagination?: { total: number, page: number, limit: number },
                    message?: string
                }>(url)

                if (response.status === 'success') {
                    this.testParameters = response.data || []
                    if (response.pagination) {
                        this.totalCount = response.pagination.total
                        this.currentPage = response.pagination.page
                        this.pageSize = response.pagination.limit
                    } else {
                        this.totalCount = this.testParameters.length
                    }
                } else {
                    this.error = response.message || 'Failed to fetch test parameters'
                    this.testParameters = []
                    this.totalCount = 0
                }
            } catch (error: any) {
                this.error = error.message || 'Failed to fetch test parameters'
                throw error
            } finally {
                this.loading = false
            }
        },

        async createTestParameter(payload: TestParameterCreatePayload) {
            this.loading = true
            this.error = null
            try {
                await api.post('/api/v1/user/test-parameter', payload)
                await this.fetchTestParameters({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to create test parameter'
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateTestParameter(payload: TestParameterUpdatePayload) {
            this.loading = true
            this.error = null
            try {
                await api.put('/api/v1/user/test-parameter', payload)
                await this.fetchTestParameters({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to update test parameter'
                throw error
            } finally {
                this.loading = false
            }
        },

        async deleteTestParameter(hash: string) {
            this.loading = true
            this.error = null
            try {
                await api.delete(`/api/v1/user/test-parameter/${hash}`)
                await this.fetchTestParameters({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to delete test parameter'
                throw error
            } finally {
                this.loading = false
            }
        }
    }
})
