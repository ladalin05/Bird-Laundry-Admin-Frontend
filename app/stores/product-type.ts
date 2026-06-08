import { defineStore } from 'pinia'
import type { StinlProductType, StinlProductTypeCreatePayload, StinlProductTypeUpdatePayload } from '@/types'
import { api } from '@/utils/api'

interface ProductTypeState {
    productTypes: StinlProductType[]
    totalCount: number
    currentPage: number
    pageSize: number
    loading: boolean
    error: string | null
}

export const useProductTypeStore = defineStore('product-type', {
    state: (): ProductTypeState => ({
        productTypes: [],
        totalCount: 0,
        currentPage: 1,
        pageSize: 20,
        loading: true,
        error: null,
    }),

    getters: {
        allProductTypes: (state) => state.productTypes,
    },

    actions: {
        async fetchProductTypes(options: { page?: number, limit?: number, search?: string } = {}) {
            this.loading = true
            this.error = null
            try {
                const params = new URLSearchParams()
                if (options.page) params.append('page', options.page.toString())
                if (options.limit) params.append('limit', options.limit.toString())
                if (options.search) params.append('search', options.search)

                const url = `/api/v1/user/product-type?${params.toString()}`
                const response = await api.get<{
                    status: string,
                    data: StinlProductType[],
                    pagination?: { total: number, page: number, limit: number },
                    message?: string
                }>(url)

                if (response.status === 'success') {
                    this.productTypes = response.data || []
                    if (response.pagination) {
                        this.totalCount = response.pagination.total
                        this.currentPage = response.pagination.page
                        this.pageSize = response.pagination.limit
                    } else {
                        this.totalCount = this.productTypes.length
                    }
                } else {
                    this.error = response.message || 'Failed to fetch product types'
                    this.productTypes = []
                    this.totalCount = 0
                }
            } catch (error: any) {
                this.error = error.message || 'Failed to fetch product types'
                throw error
            } finally {
                this.loading = false
            }
        },

        async createProductType(payload: StinlProductTypeCreatePayload) {
            this.loading = true
            this.error = null
            try {
                await api.post('/api/v1/user/product-type', payload)
                await this.fetchProductTypes({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to create product type'
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateProductType(payload: StinlProductTypeUpdatePayload) {
            this.loading = true
            this.error = null
            try {
                await api.put('/api/v1/user/product-type', payload)
                await this.fetchProductTypes({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to update product type'
                throw error
            } finally {
                this.loading = false
            }
        },

        async deleteProductType(hash: string) {
            this.loading = true
            this.error = null
            try {
                await api.delete(`/api/v1/user/product-type/${hash}`)
                await this.fetchProductTypes({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to delete product type'
                throw error
            } finally {
                this.loading = false
            }
        }
    }
})
