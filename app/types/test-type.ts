export interface TestType {
    id: number
    hash: string
    name: string
    name_km: string
    name_en: string
    status: number
    created_at?: string
}

export interface TestTypeCreatePayload {
    name?: string
    name_km: string
    name_en: string
    status?: number
}

export interface TestTypeUpdatePayload extends TestTypeCreatePayload {
    hash: string
}
