import type { EntityStatus } from './common'

/**
 * Sale Person Entity
 */
export interface SalePerson {
    id: string
    name: string
    nameSec?: string // Optional based on API "string" value which could be empty
    status: EntityStatus
    image?: string
    imageUrl?: string
    phone?: string
    email?: string
    description?: string
    address?: string
    note?: string
    createdAt: string
    updatedAt: string
}

export interface ListSalePersonResponse {
    errorCode: string
    message: string
    data: {
        records: SalePerson[]
        metadata: {
            limit: number
            offset: number
            total: number
        }
    }
}

export interface CreateSalePersonInput {
    name: string
    nameSec?: string
    phone?: string
    email?: string
    description?: string
    address?: string
    note?: string
    image?: string // Base64 or path if needed
}

export interface UpdateSalePersonInput {
    name?: string
    nameSec?: string
    status?: EntityStatus
    phone?: string
    email?: string
    description?: string
    address?: string
    note?: string
    image?: string
}
