export interface Nationality {
    id: number
    hash: string
    code: string
    name: string
    name_km: string
    name_en: string
    rank: number
    status: number
}

export interface NationalityCreatePayload {
    code: string
    name?: string
    name_km: string
    name_en: string
    rank?: number
    status?: number
}

export interface NationalityUpdatePayload {
    hash: string
    code: string
    name?: string
    name_km: string
    name_en: string
    rank?: number
    status?: number
}
