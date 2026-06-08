import { defineStore } from 'pinia'
import type { StinlProduct, StinlProductCreatePayload, StinlProductUpdatePayload } from '@/types'
import { api } from '@/utils/api'

interface ProductState {
    products: StinlProduct[]
    totalCount: number
    currentPage: number
    pageSize: number
    loading: boolean
    error: string | null
}

export const useProductStore = defineStore('product', {
    state: (): ProductState => ({
        products: [],
        totalCount: 0,
        currentPage: 1,
        pageSize: 20,
        loading: true,
        error: null,
    }),

    getters: {
        allProducts: (state) => state.products,
    },

    actions: {
        async fetchProducts(options: { page?: number, limit?: number, search?: string, product_type_hash?: string } = {}) {
            this.loading = true
            this.error = null
            try {
                const params = new URLSearchParams()
                if (options.page) params.append('page', options.page.toString())
                if (options.limit) params.append('limit', options.limit.toString())
                if (options.search) params.append('search', options.search)
                if (options.product_type_hash && options.product_type_hash !== 'all') {
                    params.append('product_type_hash', options.product_type_hash)
                }

                const url = `/api/v1/user/product?${params.toString()}`
                const response = await api.get<{
                    status: string,
                    data: StinlProduct[],
                    pagination?: { total: number, page: number, limit: number },
                    message?: string
                }>(url)

                if (response.status === 'success') {
                    this.products = response.data || []
                    if (response.pagination) {
                        this.totalCount = response.pagination.total
                        this.currentPage = response.pagination.page
                        this.pageSize = response.pagination.limit
                    } else {
                        this.totalCount = this.products.length
                    }
                } else {
                    this.error = response.message || 'Failed to fetch products'
                    this.products = []
                    this.totalCount = 0
                }
            } catch (error: any) {
                this.error = error.message || 'Failed to fetch products'
                throw error
            } finally {
                this.loading = false
            }
        },

        async createProduct(payload: StinlProductCreatePayload) {
            this.loading = true
            this.error = null
            try {
                await api.post('/api/v1/user/product', payload)
                await this.fetchProducts({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to create product'
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateProduct(payload: StinlProductUpdatePayload) {
            this.loading = true
            this.error = null
            try {
                await api.put('/api/v1/user/product', payload)
                await this.fetchProducts({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to update product'
                throw error
            } finally {
                this.loading = false
            }
        },

        async deleteProduct(hash: string) {
            this.loading = true
            this.error = null
            try {
                await api.delete(`/api/v1/user/product/${hash}`)
                await this.fetchProducts({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to delete product'
                throw error
            } finally {
                this.loading = false
            }
        }
    }
})
