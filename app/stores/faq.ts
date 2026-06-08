import { defineStore } from 'pinia'
import type { Faq } from '@/types/cms'
import { api } from '@/utils/api'

export const useFaqStore = defineStore('faq', {
    state: () => ({
        faqs: [] as Faq[],
        loading: false,
        error: null as string | null,
    }),

    actions: {
        async fetchFaqs() {
            this.loading = true
            try {
                const response = await api.get<{ status: string, data: { faqs: Faq[] } }>('/api/v1/faqs')
                this.faqs = response.data.faqs
            } catch (error: any) {
                this.error = error.message
            } finally {
                this.loading = false
            }
        },

        async createFaq(data: any) {
            this.loading = true
            try {
                await api.post('/api/v1/faqs', data)
                await this.fetchFaqs()
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateFaq(hash: string, data: any) {
            this.loading = true
            try {
                await api.patch(`/api/v1/faqs/${hash}`, data)
                await this.fetchFaqs()
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        },

        async deleteFaq(hash: string) {
            this.loading = true
            try {
                await api.delete(`/api/v1/faqs/${hash}`)
                await this.fetchFaqs()
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        }
    }
})
