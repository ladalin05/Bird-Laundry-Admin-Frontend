export interface Unit {
    id: string    // UUID/String
    hash: string
    name: string
    sort: number
    status: number
}

export interface UnitCreatePayload {
    name: string
    sort: number
    status?: number
}

export interface UnitUpdatePayload {
    hash: string
    name: string
    sort: number
    status?: number
}
