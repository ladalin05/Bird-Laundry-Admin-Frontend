import { defineStore } from 'pinia'
import { api } from '@/utils/api'

export const useProductStandardStore = defineStore('product-standard', {
    state: () => ({
        productStandards: [] as any[],
        loading: false,
        totalCount: 0,
        currentPage: 1,
        pageSize: 20,
    }),
    actions: {
        async fetchProductStandards(params: { page?: number, limit?: number, search?: string } = {}) {
            this.loading = true
            try {
                const response = await api.get<{ data: any[], pagination: any }>('/api/v1/user/product-standard', { params })
                this.productStandards = response.data
                // Update pagination from response meta if available
                if (response.pagination) {
                    this.totalCount = response.pagination.total
                    this.currentPage = response.pagination.page
                    this.pageSize = response.pagination.limit
                }
            } catch (error) {
                console.error('Failed to fetch product standards:', error)
            } finally {
                this.loading = false
            }
        },

        async createProductStandard(payload: any) {
            this.loading = true
            try {
                await api.post('/api/v1/user/product-standard', payload)
                await this.fetchProductStandards({ page: this.currentPage, limit: this.pageSize })
            } finally {
                this.loading = false
            }
        },

        async updateProductStandard(hash: string, payload: any) {
            this.loading = true
            try {
                await api.put(`/api/v1/user/product-standard/${hash}`, payload)
                await this.fetchProductStandards({ page: this.currentPage, limit: this.pageSize })
            } finally {
                this.loading = false
            }
        },

        async deleteProductStandard(hash: string) {
            this.loading = true
            try {
                await api.delete(`/api/v1/user/product-standard/${hash}`)
                await this.fetchProductStandards({ page: this.currentPage, limit: this.pageSize })
            } finally {
                this.loading = false
            }
        }
    },
    getters: {
        allProductStandards: (state) => state.productStandards
    }
})
