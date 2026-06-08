import { defineStore } from 'pinia'

interface Toast {
    id: string
    title: string
    description?: string
    type: 'success' | 'error' | 'warning' | 'info'
    duration?: number
}

interface Modal {
    id: string
    isOpen: boolean
    data?: any
}

interface UiState {
    sidebarOpen: boolean
    modals: Record<string, Modal>
    toasts: Toast[]
    loading: boolean
    loadingMessage: string
}

export const useUiStore = defineStore('ui', {
    state: (): UiState => ({
        sidebarOpen: true,
        modals: {},
        toasts: [],
        loading: false,
        loadingMessage: '',
    }),

    getters: {
        isSidebarOpen: (state) => state.sidebarOpen,

        isModalOpen: (state) => (modalId: string) => {
            return state.modals[modalId]?.isOpen ?? false
        },

        getModalData: (state) => (modalId: string) => {
            return state.modals[modalId]?.data
        },

        activeToasts: (state) => state.toasts,
    },

    actions: {
        toggleSidebar() {
            this.sidebarOpen = !this.sidebarOpen

            // Persist sidebar state
            if (import.meta.client) {
                localStorage.setItem('sidebar_open', String(this.sidebarOpen))
            }
        },

        setSidebarOpen(open: boolean) {
            this.sidebarOpen = open

            if (import.meta.client) {
                localStorage.setItem('sidebar_open', String(open))
            }
        },

        openModal(modalId: string, data?: any) {
            this.modals[modalId] = {
                id: modalId,
                isOpen: true,
                data,
            }
        },

        closeModal(modalId: string) {
            if (this.modals[modalId]) {
                this.modals[modalId].isOpen = false
                this.modals[modalId].data = undefined
            }
        },

        showToast(toast: Omit<Toast, 'id'>) {
            const id = `toast-${Date.now()}-${Math.random()}`
            const newToast: Toast = {
                id,
                ...toast,
                duration: toast.duration ?? 3000,
            }

            this.toasts.push(newToast)

            // Auto-remove toast after duration
            if (newToast.duration && newToast.duration > 0) {
                setTimeout(() => {
                    this.removeToast(id)
                }, newToast.duration)
            }

            return id
        },

        removeToast(id: string) {
            this.toasts = this.toasts.filter(t => t.id !== id)
        },

        showSuccess(title: string, description?: string) {
            return this.showToast({
                title,
                description,
                type: 'success',
            })
        },

        showError(title: string, description?: string) {
            return this.showToast({
                title,
                description,
                type: 'error',
            })
        },

        showWarning(title: string, description?: string) {
            return this.showToast({
                title,
                description,
                type: 'warning',
            })
        },

        showInfo(title: string, description?: string) {
            return this.showToast({
                title,
                description,
                type: 'info',
            })
        },

        setLoading(loading: boolean, message = '') {
            this.loading = loading
            this.loadingMessage = message
        },

        initUi() {
            // Restore sidebar state from localStorage
            if (import.meta.client) {
                const savedState = localStorage.getItem('sidebar_open')
                if (savedState !== null) {
                    this.sidebarOpen = savedState === 'true'
                }
            }
        },
    },
})
