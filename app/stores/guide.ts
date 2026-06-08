import { defineStore } from 'pinia'
import type { Guide } from '@/types/cms'
import { api } from '@/utils/api'

export const useGuideStore = defineStore('guide', {
    state: () => ({
        guides: [] as Guide[],
        loading: false,
        error: null as string | null,
    }),

    actions: {
        async fetchGuides() {
            this.loading = true
            try {
                const response = await api.get<{ status: string, data: { guides: Guide[] } }>('/api/v1/guides')
                this.guides = response.data.guides
            } catch (error: any) {
                this.error = error.message
            } finally {
                this.loading = false
            }
        },

        async createGuide(data: any) {
            this.loading = true
            try {
                await api.post('/api/v1/guides', data)
                await this.fetchGuides()
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateGuide(hash: string, data: any) {
            this.loading = true
            try {
                await api.patch(`/api/v1/guides/${hash}`, data)
                await this.fetchGuides()
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        },

        async deleteGuide(hash: string) {
            this.loading = true
            try {
                await api.delete(`/api/v1/guides/${hash}`)
                await this.fetchGuides()
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        }
    }
})
