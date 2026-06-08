import { defineStore } from 'pinia'
import type { Country, CountryCreatePayload, CountryUpdatePayload } from '@/types'
import { api } from '@/utils/api'

interface CountryState {
    countries: Country[]
    totalCount: number
    currentPage: number
    pageSize: number
    loading: boolean
    error: string | null
}

export const useCountryStore = defineStore('country', {
    state: (): CountryState => ({
        countries: [],
        totalCount: 0,
        currentPage: 1,
        pageSize: 20,
        loading: true,
        error: null,
    }),

    getters: {
        allCountries: (state) => state.countries,
    },

    actions: {
        async fetchCountries(options: { page?: number, limit?: number, search?: string } = {}) {
            this.loading = true
            this.error = null
            try {
                const params = new URLSearchParams()
                if (options.page) params.append('page', options.page.toString())
                if (options.limit) params.append('limit', options.limit.toString())
                if (options.search) params.append('search', options.search)

                const url = `/api/v1/user/country?${params.toString()}`
                const response = await api.get<{
                    status: string,
                    data: Country[],
                    pagination?: { total: number, page: number, limit: number },
                    message?: string
                }>(url)

                if (response.status === 'success') {
                    this.countries = response.data || []
                    if (response.pagination) {
                        this.totalCount = response.pagination.total
                        this.currentPage = response.pagination.page
                        this.pageSize = response.pagination.limit
                    } else {
                        this.totalCount = this.countries.length
                    }
                } else {
                    this.error = response.message || 'Failed to fetch countries'
                    this.countries = []
                    this.totalCount = 0
                }
            } catch (error: any) {
                this.error = error.message || 'Failed to fetch countries'
                throw error
            } finally {
                this.loading = false
            }
        },

        async createCountry(payload: CountryCreatePayload, config?: object) {
            this.error = null
            try {
                await api.post('/api/v1/user/country', payload, config)
                await this.fetchCountries({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to create country'
                throw error
            }
        },

        async updateCountry(payload: CountryUpdatePayload, config?: object) {
            this.error = null
            try {
                await api.put('/api/v1/user/country', payload, config)
                await this.fetchCountries({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to update country'
                throw error
            }
        },

        async deleteCountry(hash: string, config?: object) {
            this.error = null
            try {
                await api.delete(`/api/v1/user/country/${hash}`, config)
                await this.fetchCountries({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message || 'Failed to delete country'
                throw error
            }
        }
    }
})
