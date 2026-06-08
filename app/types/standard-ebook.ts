export interface StandardEbook {
    id: number
    hash: string
    name: string
    number_of_pages: number
    cs_number: string
    year_of_approval?: number | null
    year_of_revision?: number | null
    code?: string | null
    category: string
    service_id: number
    template_name?: string | null
    status: number
}

export interface StandardEbookCreatePayload {
    name: string
    number_of_pages: number
    cs_number: string
    year_of_approval?: number | null
    year_of_revision?: number | null
    code?: string | null
    category: string
    service_id: number
    template_name?: string | null
    status?: number
}

export interface StandardEbookUpdatePayload extends StandardEbookCreatePayload {
    hash: string
}
