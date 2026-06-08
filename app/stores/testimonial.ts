import { defineStore } from 'pinia'
import type { Testimonial } from '@/types/cms'
import { api } from '@/utils/api'

export const useTestimonialStore = defineStore('testimonial', {
    state: () => ({
        testimonials: [] as Testimonial[],
        loading: false,
        error: null as string | null,
    }),

    actions: {
        async fetchTestimonials() {
            this.loading = true
            try {
                const response = await api.get<{ status: string, data: { testimonials: Testimonial[] } }>('/api/v1/testimonials')
                this.testimonials = response.data.testimonials
            } catch (error: any) {
                this.error = error.message
            } finally {
                this.loading = false
            }
        },

        async createTestimonial(data: any) {
            this.loading = true
            try {
                await api.post('/api/v1/testimonials', data)
                await this.fetchTestimonials()
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateTestimonial(hash: string, data: any) {
            this.loading = true
            try {
                await api.patch(`/api/v1/testimonials/${hash}`, data)
                await this.fetchTestimonials()
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        },

        async deleteTestimonial(hash: string) {
            this.loading = true
            try {
                await api.delete(`/api/v1/testimonials/${hash}`)
                await this.fetchTestimonials()
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        }
    }
})
