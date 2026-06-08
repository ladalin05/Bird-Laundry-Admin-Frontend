/**
 * Payment Term Unit Type
 */
export type PaymentTermUnit = 'HOUR' | 'DAY' | 'WEEK' | 'MONTH' | 'QUARTER' | 'SEMI_ANNUAL' | 'YEAR'

/**
 * Payment Term Entity
 */
export interface PaymentTerm {
    id: string
    name: string
    value: number
    unit: PaymentTermUnit
    description?: string
    createdAt: string
    updatedAt: string
}

/**
 * Payment Term List Response
 */
export interface ListPaymentTermResponse {
    errorCode: string
    message: string
    data: {
        records: PaymentTerm[]
        metadata: {
            limit: number
            offset: number
            total: number
        }
    }
}

/**
 * Create Payment Term Input
 */
export interface CreatePaymentTermInput {
    name: string
    value: number
    unit: PaymentTermUnit
    description?: string
}

/**
 * Update Payment Term Input
 */
export interface UpdatePaymentTermInput {
    name?: string
    value?: number
    unit?: PaymentTermUnit
    description?: string
}
