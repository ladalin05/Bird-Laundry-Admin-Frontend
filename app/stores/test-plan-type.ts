import { defineStore } from 'pinia'
import type { TestPlanType, TestPlanTypeCreatePayload, TestPlanTypeUpdatePayload } from '@/types'
import { api } from '@/utils/api'

interface TestPlanTypeState {
    testPlanTypes: TestPlanType[]
    totalCount: number
    currentPage: number
    pageSize: number
    loading: boolean
    error: string | null
}

export const useTestPlanTypeStore = defineStore('test-plan-type', {
    state: (): TestPlanTypeState => ({
        testPlanTypes: [],
        totalCount: 0,
        currentPage: 1,
        pageSize: 20,
        loading: true,
        error: null,
    }),

    getters: {
        allTestPlanTypes: (state) => state.testPlanTypes,
    },

    actions: {
        async fetchTestPlanTypes(options: { page?: number, limit?: number, search?: string } = {}) {
            this.loading = true
            this.error = null
            try {
                const params = new URLSearchParams()
                if (options.page) params.append('page', options.page.toString())
                if (options.limit) params.append('limit', options.limit.toString())
                if (options.search) params.append('search', options.search)

                const url = `/api/v1/user/test-plan-type?${params.toString()}`
                const response = await api.get<{
                    status: string,
                    data: TestPlanType[],
                    pagination?: { total: number, page: number, limit: number },
                    message?: string
                }>(url)

                if (response.status === 'success') {
                    this.testPlanTypes = response.data || []
                    if (response.pagination) {
                        this.totalCount = response.pagination.total
                        this.currentPage = response.pagination.page
                        this.pageSize = response.pagination.limit
                    } else {
                        this.totalCount = this.testPlanTypes.length
                    }
                } else {
                    this.error = response.message || 'Failed to fetch test plan types'
                    this.testPlanTypes = []
                    this.totalCount = 0
                }
            } catch (error: any) {
                this.error = error.message || 'Failed to fetch test plan types'
                throw error
            } finally {
                this.loading = false
            }
        },

        async createTestPlanType(payload: TestPlanTypeCreatePayload) {
            this.loading = true
            this.error = null
            try {
                await api.post('/api/v1/user/test-plan-type', payload)
                await this.fetchTestPlanTypes({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to create test plan type'
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateTestPlanType(payload: TestPlanTypeUpdatePayload) {
            this.loading = true
            this.error = null
            try {
                await api.put('/api/v1/user/test-plan-type', payload)
                await this.fetchTestPlanTypes({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to update test plan type'
                throw error
            } finally {
                this.loading = false
            }
        },

        async deleteTestPlanType(hash: string) {
            this.loading = true
            this.error = null
            try {
                await api.delete(`/api/v1/user/test-plan-type/${hash}`)
                await this.fetchTestPlanTypes({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to delete test plan type'
                throw error
            } finally {
                this.loading = false
            }
        }
    }
})
