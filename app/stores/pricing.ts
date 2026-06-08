import { defineStore } from 'pinia'
import { api } from '@/utils/api'

export const usePricingStore = defineStore('pricing', {
    state: () => ({
        loading: false,
        error: null as string | null,
    }),

    actions: {
        async getExchangeRate(code: string) {
            this.loading = true
            try {
                const response = await api.get<{ status: string, data: { exchange_rate: any } }>(`/api/v1/cms/exchange-rate?code=${code}`)
                return response.data
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        }
    }
})
