export interface TestParameter {
    id: number
    hash: string
    public_service_code: number
    name: string
    name_km: string
    name_en: string
    type_id: number
    price: number
    process_time: number
    status: number
    created_at?: string
}

export interface TestParameterCreatePayload {
    public_service_code: number
    name?: string
    name_km: string
    name_en: string
    type_id: number
    price: number
    process_time: number
    status?: number
}

export interface TestParameterUpdatePayload extends TestParameterCreatePayload {
    hash: string
}
