export interface CsicBook {
    id: number
    hash: string
    code: string
    description: string
    status: number
}

export interface CsicBookCreatePayload {
    code: string
    description: string
    status?: number
}

export interface CsicBookUpdatePayload extends CsicBookCreatePayload {
    hash: string
}
