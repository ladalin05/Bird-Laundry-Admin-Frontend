export interface TestPlan {
    id: number
    hash: string
    name_km: string
    name_en: string
    status: number
}

export interface TestPlanCreatePayload {
    name_km: string
    name_en: string
    status?: number
}

export interface TestPlanUpdatePayload extends TestPlanCreatePayload {
    hash: string
}
