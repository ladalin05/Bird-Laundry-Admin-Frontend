export interface TestPlanType {
    id: number
    hash: string
    name_km: string
    name_en: string
    status: number
}

export interface TestPlanTypeCreatePayload {
    name_km: string
    name_en: string
    status?: number
}

export interface TestPlanTypeUpdatePayload extends TestPlanTypeCreatePayload {
    hash: string
}
