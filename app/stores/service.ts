import { defineStore } from 'pinia'
import type { Service, ServiceCategory } from '@/types/cms'
import { api } from '@/utils/api'

export const useServiceStore = defineStore('service', {
    state: () => ({
        services: [] as Service[],
        categories: [] as ServiceCategory[],
        loading: false,
        error: null as string | null,
    }),

    actions: {
        async fetchServices() {
            this.loading = true
            try {
                const response = await api.get<{ status: string, data: { services: Service[] } }>('/api/v1/services')
                this.services = response.data.services
            } catch (error: any) {
                this.error = error.message
            } finally {
                this.loading = false
            }
        },

        async fetchCategories() {
            this.loading = true
            try {
                const response = await api.get<{ status: string, data: { categories: ServiceCategory[] } }>('/api/v1/services/categories')
                this.categories = response.data.categories
            } catch (error: any) {
                this.error = error.message
            } finally {
                this.loading = false
            }
        },

        async createService(data: any) {
            this.loading = true
            try {
                await api.post('/api/v1/services', data)
                await this.fetchServices()
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateService(hash: string, data: any) {
            this.loading = true
            try {
                await api.patch(`/api/v1/services/${hash}`, data)
                await this.fetchServices()
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        },

        async deleteService(hash: string) {
            this.loading = true
            try {
                await api.delete(`/api/v1/services/${hash}`)
                await this.fetchServices()
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        },

        async createCategory(data: any) {
            this.loading = true
            try {
                await api.post('/api/v1/services/categories', data)
                await this.fetchCategories()
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateCategory(hash: string, data: any) {
            this.loading = true
            try {
                await api.patch(`/api/v1/services/categories/${hash}`, data)
                await this.fetchCategories()
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        },

        async deleteCategory(hash: string) {
            this.loading = true
            try {
                await api.delete(`/api/v1/services/categories/${hash}`)
                await this.fetchCategories()
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        }
    }
})
