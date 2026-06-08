import type { EntityStatus, PaginatedResponse } from './common'

export type SequenceEntityType = string

/**
 * Sequence Group
 */
export interface SequenceGroup {
    id: string
    name: string
    description: string
    createdAt?: string
    updatedAt?: string
}

/**
 * Sequence Number Entity
 */
export interface SequenceNumber {
    id: string
    sequenceGroupId: string
    billerId: string
    entity: SequenceEntityType
    name: string
    description: string
    prefix: string
    dateFormat: string
    start: number
    currentValue: number
    numLength: number
    separator: string
    suffix: string
    status: EntityStatus
    isDefault: boolean
    sequenceGroup?: SequenceGroup
    createdAt?: string
    updatedAt?: string
}

export interface CreateSequenceNumberInput {
    name: string
    sequenceGroupId: string
    entity: SequenceEntityType
    prefix?: string
    dateFormat?: string
    separator?: string
    start: number
    currentValue?: number
    numLength: number
    suffix?: string
    description?: string
    isDefault?: boolean
}

export interface UpdateSequenceNumberInput {
    name?: string
    sequenceGroupId?: string
    entity?: SequenceEntityType
    description?: string
    prefix?: string
    dateFormat?: string
    separator?: string
    start?: number
    currentValue?: number
    numLength?: number
    suffix?: string
    isDefault?: boolean
    status?: EntityStatus
}

export interface CreateSequenceGroupInput {
    name: string
    description?: string
}

export type ListSequenceNumberResponse = PaginatedResponse<SequenceNumber>
export type ListSequenceGroupResponse = PaginatedResponse<SequenceGroup>
