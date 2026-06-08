export interface StinlProduct {
    id: number
    hash: string
    name_km: string
    name_en: string
    code: string | null
    plan_type_id: number | null
    product_type_id: number | null
    status: number
}

export interface StinlProductStandard {
    plan_id: number
    plan_type_id: number
    parameter_hash: string
    unit_id?: number | null
    start_value?: number | null
    end_value?: number | null
    comparison_operator?: string | null
    standard_text?: string | null
}

export interface StinlProductCreatePayload {
    name_km: string
    name_en: string
    code?: string
    plan_type_id?: number
    product_type_id?: number
    status?: number
    standards?: StinlProductStandard[]
}

export interface StinlProductUpdatePayload extends StinlProductCreatePayload {
    hash: string
}
