import { defineStore } from 'pinia'
import type { Banner } from '@/types/cms'
import { api } from '@/utils/api'

export const useBannerStore = defineStore('banner', {
    state: () => ({
        banners: [] as Banner[],
        loading: false,
        error: null as string | null,
    }),

    actions: {
        async fetchBanners() {
            this.loading = true
            try {
                const response = await api.get<{ status: string, data: { banners: Banner[] } }>('/api/v1/banners')
                this.banners = response.data.banners
            } catch (error: any) {
                this.error = error.message
            } finally {
                this.loading = false
            }
        },

        async createBanner(data: any) {
            this.loading = true
            try {
                await api.post('/api/v1/banners', data)
                await this.fetchBanners()
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateBanner(hash: string, data: any) {
            this.loading = true
            try {
                await api.patch(`/api/v1/banners/${hash}`, data)
                await this.fetchBanners()
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        },

        async deleteBanner(hash: string) {
            this.loading = true
            try {
                await api.delete(`/api/v1/banners/${hash}`)
                await this.fetchBanners()
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        }
    }
})
