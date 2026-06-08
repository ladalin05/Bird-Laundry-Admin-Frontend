import { defineStore } from 'pinia'
import type { TestPlan, TestPlanCreatePayload, TestPlanUpdatePayload } from '@/types'
import { api } from '@/utils/api'

interface TestPlanState {
    testPlans: TestPlan[]
    totalCount: number
    currentPage: number
    pageSize: number
    loading: boolean
    error: string | null
}

export const useTestPlanStore = defineStore('test-plan', {
    state: (): TestPlanState => ({
        testPlans: [],
        totalCount: 0,
        currentPage: 1,
        pageSize: 20,
        loading: true,
        error: null,
    }),

    getters: {
        allTestPlans: (state) => state.testPlans,
    },

    actions: {
        async fetchTestPlans(options: { page?: number, limit?: number, search?: string } = {}) {
            this.loading = true
            this.error = null
            try {
                const params = new URLSearchParams()
                if (options.page) params.append('page', options.page.toString())
                if (options.limit) params.append('limit', options.limit.toString())
                if (options.search) params.append('search', options.search)

                const url = `/api/v1/user/test-plan?${params.toString()}`
                const response = await api.get<{
                    status: string,
                    data: TestPlan[],
                    pagination?: { total: number, page: number, limit: number },
                    message?: string
                }>(url)

                if (response.status === 'success') {
                    this.testPlans = response.data || []
                    if (response.pagination) {
                        this.totalCount = response.pagination.total
                        this.currentPage = response.pagination.page
                        this.pageSize = response.pagination.limit
                    } else {
                        this.totalCount = this.testPlans.length
                    }
                } else {
                    this.error = response.message || 'Failed to fetch test plans'
                    this.testPlans = []
                    this.totalCount = 0
                }
            } catch (error: any) {
                this.error = error.message || 'Failed to fetch test plans'
                throw error
            } finally {
                this.loading = false
            }
        },

        async createTestPlan(payload: TestPlanCreatePayload) {
            this.loading = true
            this.error = null
            try {
                await api.post('/api/v1/user/test-plan', payload)
                await this.fetchTestPlans({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to create test plan'
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateTestPlan(payload: TestPlanUpdatePayload) {
            this.loading = true
            this.error = null
            try {
                await api.put('/api/v1/user/test-plan', payload)
                await this.fetchTestPlans({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to update test plan'
                throw error
            } finally {
                this.loading = false
            }
        },

        async deleteTestPlan(hash: string) {
            this.loading = true
            this.error = null
            try {
                await api.delete(`/api/v1/user/test-plan/${hash}`)
                await this.fetchTestPlans({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to delete test plan'
                throw error
            } finally {
                this.loading = false
            }
        }
    }
})
