/**
 * Exchange Rate Entity (Backend Schema)
 */
export interface ExchangeRate {
    id: string
    source: string
    baseCcy: string
    quoteCcy: string
    rate: number
    effectiveDate: string
    createdAt: string
    updatedAt: string
}

/**
 * Exchange Rate List Response
 */
export interface ListExchangeRateResponse {
    errorCode: string
    message: string
    data: {
        records: ExchangeRate[]
        metadata: {
            limit: number
            offset: number
            total: number
        }
    }
}

/**
 * Create Exchange Rate Input
 */
export interface CreateExchangeRateInput {
    baseCcy: string
    quoteCcy: string
    rate: number
    effectiveDate: string
}
