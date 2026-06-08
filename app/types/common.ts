/**
 * Base API Response Structure
 * All API responses follow this format:
 * - errorCode: Error code string (empty on success)
 * - message: Response message
 * - data: Response payload
 */
export interface ApiResponse<T = unknown> {
    errorCode: string
    message: string
    errors?: Record<string, string> | null
    data: T
}

/**
 * Paginated Response Metadata
 */
export interface PaginatedMetadata {
    limit: number
    offset: number
    total: number
}

/**
 * Paginated Response Structure
 */
export interface PaginatedResponse<T = unknown> {
    errorCode: string
    message: string
    data: {
        records: T[]
        metadata: PaginatedMetadata
    }
}

/**
 * API Error Type
 */
export interface ApiError {
    errorCode: string
    message: string
    statusCode: number
}

/**
 * Common Entity Status
 */
export type EntityStatus = 'ACTIVE' | 'INACTIVE' | 'DELETED'
