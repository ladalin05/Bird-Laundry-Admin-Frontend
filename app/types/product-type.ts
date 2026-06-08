export interface ProductType {
    id: number
    hash: string
    name_km: string
    name_en: string
    code: string | null
    test_type_id: number | null
    status: number
}

export interface ProductTypeCreatePayload {
    name_km: string
    name_en: string
    code?: string
    test_type_id?: number
    status?: number
}

export interface ProductTypeUpdatePayload extends ProductTypeCreatePayload {
    hash: string
}
