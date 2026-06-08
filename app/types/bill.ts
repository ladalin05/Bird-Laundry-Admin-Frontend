import type { PaginatedResponse } from './common'

export interface BillItem {
    description: string
    quantity: number
    price: number
}

export type BillStatus = 'pending' | 'paid' | 'overdue'

export interface Bill {
    id: string
    billNumber: string
    customer: string
    date: string
    dueDate: string
    status: BillStatus
    items: BillItem[]
    amount: number
    notes?: string
    createdAt?: string
    updatedAt?: string
}

export interface CreateBillInput {
    billNumber: string
    customer: string
    date: string
    dueDate: string
    items: BillItem[]
    notes?: string
}

export interface UpdateBillInput extends Partial<CreateBillInput> {
    status?: BillStatus
}

export interface BillFilters {
    status?: BillStatus
    customer?: string
    startDate?: string
    endDate?: string
}

export type BillResponse = PaginatedResponse<Bill>
