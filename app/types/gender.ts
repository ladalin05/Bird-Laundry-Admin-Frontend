export interface Gender {
    id: number
    hash: string
    name: string
    name_km: string
    name_en: string
    status: number
}

export interface GenderCreatePayload {
    name_km: string
    name_en: string
    name?: string
    status?: number
}

export interface GenderUpdatePayload extends GenderCreatePayload {
    hash: string
}
