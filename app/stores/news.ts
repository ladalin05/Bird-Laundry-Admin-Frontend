import { defineStore } from 'pinia'
import type { News } from '@/types/cms'
import { api } from '@/utils/api'

export const useNewsStore = defineStore('news', {
    state: () => ({
        news: [] as News[],
        loading: false,
        error: null as string | null,
    }),

    actions: {
        async fetchNews() {
            this.loading = true
            try {
                const response = await api.get<{ status: string, data: { news: News[] } }>('/api/v1/news')
                this.news = response.data.news
            } catch (error: any) {
                this.error = error.message
            } finally {
                this.loading = false
            }
        },

        async createNews(data: any) {
            this.loading = true
            try {
                await api.post('/api/v1/news', data)
                await this.fetchNews()
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateNews(hash: string, data: any) {
            this.loading = true
            try {
                await api.patch(`/api/v1/news/${hash}`, data)
                await this.fetchNews()
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        },

        async deleteNews(hash: string) {
            this.loading = true
            try {
                await api.delete(`/api/v1/news/${hash}`)
                await this.fetchNews()
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        }
    }
})
