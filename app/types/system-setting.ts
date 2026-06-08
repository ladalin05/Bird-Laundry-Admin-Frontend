export interface SystemSetting {
    id: number
    name: string
    slug: string
    value: string
    status: number
}

export interface SettingUpdatePayload {
    slug: string
    value: string
    status: number
}

export interface SettingCreatePayload {
    name: string
    slug: string
    value: string
    status: number
}
