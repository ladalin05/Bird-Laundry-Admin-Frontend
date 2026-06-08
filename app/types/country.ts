export interface Country {
    id: number
    hash: string
    name_km: string
    name_en: string
    numeric_code: number
    standard_alpha_2: string
    standard_alpha_3: string
    status: number
}

export interface CountryCreatePayload {
    name_km: string
    name_en: string
    numeric_code: number
    standard_alpha_2: string
    standard_alpha_3: string
    status?: number
}

export interface CountryUpdatePayload extends CountryCreatePayload {
    hash: string
}
