import { defineStore } from 'pinia'
import type {
    Province, District, Commune, Village,
    LocationCreatePayload, LocationUpdatePayload
} from '@/types'
import { api } from '@/utils/api'

interface PaginationState {
    total: number
    page: number
    limit: number
}

interface LocationState {
    provinces: Province[]
    provincePagination: PaginationState
    districts: District[]
    districtPagination: PaginationState
    communes: Commune[]
    communePagination: PaginationState
    villages: Village[]
    villagePagination: PaginationState
    districtsLookup: District[]
    communesLookup: Commune[]
    loading: boolean
    error: string | null
}

export const useLocationStore = defineStore('location', {
    state: (): LocationState => ({
        provinces: [],
        provincePagination: { total: 0, page: 1, limit: 20 },
        districts: [],
        districtPagination: { total: 0, page: 1, limit: 20 },
        communes: [],
        communePagination: { total: 0, page: 1, limit: 20 },
        villages: [],
        villagePagination: { total: 0, page: 1, limit: 20 },
        districtsLookup: [],
        communesLookup: [],
        loading: false,
        error: null,
    }),

    getters: {
        allProvinces: (state) => state.provinces,
        allDistricts: (state) => state.districts,
        allCommunes: (state) => state.communes,
        allVillages: (state) => state.villages,
    },

    actions: {
        // --- Provinces ---
        async fetchProvinces(options: { page?: number, limit?: number, search?: string } = {}) {
            this.loading = true
            this.error = null
            try {
                const params = new URLSearchParams()
                if (options.page) params.append('page', options.page.toString())
                if (options.limit) params.append('limit', options.limit.toString())
                if (options.search) params.append('search', options.search)

                const url = `/api/v1/user/location/province?${params.toString()}`
                const response = await api.get<{
                    status: string,
                    data: Province[],
                    pagination?: { total: number, page: number, limit: number },
                    message?: string
                }>(url)

                if (response.status === 'success') {
                    this.provinces = response.data || []
                    if (response.pagination) {
                        this.provincePagination = response.pagination
                    } else {
                        this.provincePagination = { total: this.provinces.length, page: 1, limit: this.provinces.length }
                    }
                } else {
                    this.error = response.message || 'Failed to fetch provinces'
                    this.provinces = []
                    this.provincePagination = { total: 0, page: 1, limit: 20 }
                }
            } catch (error: any) {
                this.error = error.message || 'Failed to fetch provinces'
            } finally {
                this.loading = false
            }
        },

        async createProvince(payload: LocationCreatePayload, config?: object) {
            this.loading = true
            try {
                await api.post('/api/v1/user/location/province', payload, config)
                await this.fetchProvinces({ page: this.provincePagination.page, limit: this.provincePagination.limit })
            } catch (error: any) {
                this.error = error.message || 'Failed to create province'
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateProvince(payload: LocationUpdatePayload, config?: object) {
            this.loading = true
            try {
                await api.put('/api/v1/user/location/province', payload, config)
                await this.fetchProvinces({ page: this.provincePagination.page, limit: this.provincePagination.limit })
            } catch (error: any) {
                this.error = error.message || 'Failed to update province'
                throw error
            } finally {
                this.loading = false
            }
        },

        async deleteProvince(hash: string, config?: object) {
            this.loading = true
            try {
                await api.delete(`/api/v1/user/location/province/${hash}`, config)
                await this.fetchProvinces({ page: this.provincePagination.page, limit: this.provincePagination.limit })
            } catch (error: any) {
                this.error = error.message || 'Failed to delete province'
                throw error
            } finally {
                this.loading = false
            }
        },

        // --- Districts ---
        async fetchDistricts(provinceId?: number, options: { page?: number, limit?: number, search?: string } = {}) {
            this.loading = true
            this.error = null
            try {
                const params = new URLSearchParams()
                if (provinceId) params.append('province_id', provinceId.toString())
                if (options.page) params.append('page', options.page.toString())
                if (options.limit) params.append('limit', options.limit.toString())
                if (options.search) params.append('search', options.search)

                const url = `/api/v1/user/location/district?${params.toString()}`
                const response = await api.get<{
                    status: string,
                    data: District[],
                    pagination?: { total: number, page: number, limit: number },
                    message?: string
                }>(url)

                if (response.status === 'success') {
                    this.districts = response.data || []
                    if (response.pagination) {
                        this.districtPagination = response.pagination
                    } else {
                        this.districtPagination = { total: this.districts.length, page: 1, limit: this.districts.length }
                    }
                } else {
                    this.error = response.message || 'Failed to fetch districts'
                    this.districts = []
                    this.districtPagination = { total: 0, page: 1, limit: 20 }
                }
            } catch (error: any) {
                this.error = error.message || 'Failed to fetch districts'
            } finally {
                this.loading = false
            }
        },

        async createDistrict(payload: LocationCreatePayload, config?: object) {
            this.loading = true
            try {
                await api.post('/api/v1/user/location/district', payload, config)
                await this.fetchDistricts(payload.province_id, { page: this.districtPagination.page, limit: this.districtPagination.limit })
            } catch (error: any) {
                this.error = error.message || 'Failed to create district'
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateDistrict(payload: LocationUpdatePayload, config?: object) {
            this.loading = true
            try {
                await api.put('/api/v1/user/location/district', payload, config)
                await this.fetchDistricts(payload.province_id, { page: this.districtPagination.page, limit: this.districtPagination.limit })
            } catch (error: any) {
                this.error = error.message || 'Failed to update district'
                throw error
            } finally {
                this.loading = false
            }
        },

        async deleteDistrict(hash: string, provinceId?: number, config?: object) {
            this.loading = true
            try {
                await api.delete(`/api/v1/user/location/district/${hash}`, config)
                await this.fetchDistricts(provinceId, { page: this.districtPagination.page, limit: this.districtPagination.limit })
            } catch (error: any) {
                this.error = error.message || 'Failed to delete district'
                throw error
            } finally {
                this.loading = false
            }
        },

        async fetchDistrictsLookup() {
            try {
                const response = await api.get<{
                    status: string,
                    data: District[]
                }>('/api/v1/user/location/district?limit=500')

                if (response.status === 'success') {
                    this.districtsLookup = response.data || []
                }
            } catch (error: any) {
                console.error('Failed to fetch districts lookup:', error)
            }
        },

        // --- Communes ---
        async fetchCommunes(districtId?: number, options: { page?: number, limit?: number, search?: string } = {}) {
            this.loading = true
            this.error = null
            try {
                const params = new URLSearchParams()
                if (districtId) params.append('district_id', districtId.toString())
                if (options.page) params.append('page', options.page.toString())
                if (options.limit) params.append('limit', options.limit.toString())
                if (options.search) params.append('search', options.search)

                const url = `/api/v1/user/location/commune?${params.toString()}`
                const response = await api.get<{
                    status: string,
                    data: Commune[],
                    pagination?: { total: number, page: number, limit: number },
                    message?: string
                }>(url)

                if (response.status === 'success') {
                    this.communes = response.data || []
                    if (response.pagination) {
                        this.communePagination = response.pagination
                    } else {
                        this.communePagination = { total: this.communes.length, page: 1, limit: this.communes.length }
                    }
                } else {
                    this.error = response.message || 'Failed to fetch communes'
                    this.communes = []
                    this.communePagination = { total: 0, page: 1, limit: 20 }
                }
            } catch (error: any) {
                this.error = error.message || 'Failed to fetch communes'
            } finally {
                this.loading = false
            }
        },

        async createCommune(payload: LocationCreatePayload, config?: object) {
            this.loading = true
            try {
                await api.post('/api/v1/user/location/commune', payload, config)
                await this.fetchCommunes(payload.district_id, { page: this.communePagination.page, limit: this.communePagination.limit })
            } catch (error: any) {
                this.error = error.message || 'Failed to create commune'
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateCommune(payload: LocationUpdatePayload, config?: object) {
            this.loading = true
            try {
                await api.put('/api/v1/user/location/commune', payload, config)
                await this.fetchCommunes(payload.district_id, { page: this.communePagination.page, limit: this.communePagination.limit })
            } catch (error: any) {
                this.error = error.message || 'Failed to update commune'
                throw error
            } finally {
                this.loading = false
            }
        },

        async deleteCommune(hash: string, districtId?: number, config?: object) {
            this.loading = true
            try {
                await api.delete(`/api/v1/user/location/commune/${hash}`, config)
                await this.fetchCommunes(districtId, { page: this.communePagination.page, limit: this.communePagination.limit })
            } catch (error: any) {
                this.error = error.message || 'Failed to delete commune'
                throw error
            } finally {
                this.loading = false
            }
        },

        async fetchCommunesLookup() {
            try {
                const response = await api.get<{
                    status: string,
                    data: Commune[]
                }>('/api/v1/user/location/commune?limit=2000')

                if (response.status === 'success') {
                    this.communesLookup = response.data || []
                }
            } catch (error: any) {
                console.error('Failed to fetch communes lookup:', error)
            }
        },

        // --- Villages ---
        async fetchVillages(communeId?: number, options: { page?: number, limit?: number, search?: string } = {}) {
            this.loading = true
            this.error = null
            try {
                const params = new URLSearchParams()
                if (communeId) params.append('commune_id', communeId.toString())
                if (options.page) params.append('page', options.page.toString())
                if (options.limit) params.append('limit', options.limit.toString())
                if (options.search) params.append('search', options.search)

                const url = `/api/v1/user/location/village?${params.toString()}`
                const response = await api.get<{
                    status: string,
                    data: Village[],
                    pagination?: { total: number, page: number, limit: number },
                    message?: string
                }>(url)

                if (response.status === 'success') {
                    this.villages = response.data || []
                    if (response.pagination) {
                        this.villagePagination = response.pagination
                    } else {
                        this.villagePagination = { total: this.villages.length, page: 1, limit: this.villages.length }
                    }
                } else {
                    this.error = response.message || 'Failed to fetch villages'
                    this.villages = []
                    this.villagePagination = { total: 0, page: 1, limit: 20 }
                }
            } catch (error: any) {
                this.error = error.message || 'Failed to fetch villages'
            } finally {
                this.loading = false
            }
        },

        async createVillage(payload: LocationCreatePayload, config?: object) {
            this.loading = true
            try {
                await api.post('/api/v1/user/location/village', payload, config)
                await this.fetchVillages(payload.commune_id, { page: this.villagePagination.page, limit: this.villagePagination.limit })
            } catch (error: any) {
                this.error = error.message || 'Failed to create village'
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateVillage(payload: LocationUpdatePayload, config?: object) {
            this.loading = true
            try {
                await api.put('/api/v1/user/location/village', payload, config)
                await this.fetchVillages(payload.commune_id, { page: this.villagePagination.page, limit: this.villagePagination.limit })
            } catch (error: any) {
                this.error = error.message || 'Failed to update village'
                throw error
            } finally {
                this.loading = false
            }
        },

        async deleteVillage(hash: string, communeId?: number, config?: object) {
            this.loading = true
            try {
                await api.delete(`/api/v1/user/location/village/${hash}`, config)
                await this.fetchVillages(communeId, { page: this.villagePagination.page, limit: this.villagePagination.limit })
            } catch (error: any) {
                this.error = error.message || 'Failed to delete village'
                throw error
            } finally {
                this.loading = false
            }
        }
    }
})
