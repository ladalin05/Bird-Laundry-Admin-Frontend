import { defineStore } from 'pinia'
import type { SystemSetting, SettingUpdatePayload, SettingCreatePayload } from '@/types/system-setting'
import { api } from '@/utils/api'

interface SettingsState {
    settings: SystemSetting[]
    currentPage: number
    pageSize: number
    totalCount: number
    loading: boolean
    error: string | null
}

export const useSettingsStore = defineStore('settings', {
    state: (): SettingsState => ({
        settings: [],
        currentPage: 1,
        pageSize: 10,
        totalCount: 0,
        loading: false,
        error: null,
    }),

    actions: {
        async fetchSettings(options: { page?: number, limit?: number, search?: string } = {}) {
            this.loading = true
            this.error = null
            try {
                const params = new URLSearchParams()
                if (options.page) params.append('page', options.page.toString())
                if (options.limit) params.append('limit', options.limit.toString())
                if (options.search) params.append('search', options.search)

                const url = `/api/v1/user/setting?${params.toString()}`
                const response = await api.get<{
                    status: string,
                    data: SystemSetting[],
                    pagination?: { total: number, page: number, limit: number },
                    message?: string
                }>(url)

                if (response.status === 'success') {
                    this.settings = response.data || []
                    if (response.pagination) {
                        this.totalCount = response.pagination.total
                        this.currentPage = response.pagination.page
                        this.pageSize = response.pagination.limit
                    } else {
                        this.totalCount = this.settings.length
                    }
                } else {
                    this.error = response.message || 'Failed to fetch settings'
                    this.settings = []
                    this.totalCount = 0
                }
            } catch (error: any) {
                this.error = error.message || 'Failed to fetch settings'
            } finally {
                this.loading = false
            }
        },

        async updateSetting(payload: SettingUpdatePayload) {
            this.loading = true
            try {
                await api.put('/api/v1/user/setting', payload)
                await this.fetchSettings({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        },

        async createSetting(payload: SettingCreatePayload) {
            this.loading = true
            try {
                await api.post('/api/v1/user/setting', payload)
                await this.fetchSettings({ page: this.currentPage, limit: this.pageSize })
            } catch (error: any) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        }
    }
})
