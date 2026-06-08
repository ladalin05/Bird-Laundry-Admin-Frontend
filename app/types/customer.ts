import type { EntityStatus } from './common'

/**
 * Customer Entity
 */
export interface Customer {
    id: string
    name: string
    email?: string
    phone?: string
    address?: string
    taxId?: string
    status: EntityStatus
    totalAmount: number
    createdAt?: string
    updatedAt?: string
}

/**
 * Create Customer Input
 */
export interface CreateCustomerInput {
    name: string
    email?: string
    phone?: string
    address?: string
    taxId?: string
    status?: EntityStatus
}

/**
 * Update Customer Input
 */
export interface UpdateCustomerInput {
    name?: string
    email?: string
    phone?: string
    address?: string
    taxId?: string
    status?: EntityStatus
}

/**
 * Customer Filters
 */
export interface CustomerFilters {
    search?: string
    status?: EntityStatus
    page?: number
    pageSize?: number
}
