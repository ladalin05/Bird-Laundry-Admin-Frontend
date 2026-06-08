export interface Province {
    id?: number
    code: number
    hash: string
    name: string
    name_km: string
    name_en: string
    type_en: string
    type_km: string
    status: number
}

export interface District {
    id?: number
    code: number
    hash: string
    name: string
    name_km: string
    name_en: string
    type_en: string
    type_km: string
    province_id: number
    status: number
}

export interface Commune {
    id?: number
    code: number
    hash: string
    name: string
    name_km: string
    name_en: string
    type_en: string
    type_km: string
    district_id: number
    status: number
}

export interface Village {
    id?: number
    code: number
    hash: string
    name: string
    name_km: string
    name_en: string
    type_km: string
    type_en: string
    commune_id: number | null
    status: number
}

export interface LocationCreatePayload {
    code: number
    name: string
    name_en?: string
    name_km?: string
    type_en?: string
    type_km?: string
    province_id?: number
    district_id?: number
    commune_id?: number
    status?: number
}

export interface LocationUpdatePayload extends LocationCreatePayload {
    hash: string
}
