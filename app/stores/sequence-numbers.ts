import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useApi } from '@/utils/api'
import type { ApiResponse } from '@/types/common'
import type { SystemSetting } from '@/types/system-setting'
import type {
    SequenceNumber,
    SequenceGroup,
    ListSequenceNumberResponse,
    ListSequenceGroupResponse,
    CreateSequenceNumberInput,
    UpdateSequenceNumberInput,
    CreateSequenceGroupInput
} from '@/types/sequence-number'

export const useSequenceNumbersStore = defineStore('sequenceNumbers', () => {
    const api = useApi()

    // State
    const records = ref<SequenceNumber[]>([])
    const groups = ref<SequenceGroup[]>([])
    const currentRecord = ref<SequenceNumber | null>(null)
    const entities = ref<SystemSetting[]>([])
    const loading = ref(true)
    const error = ref<string | null>(null)

    // Pagination
    const limit = ref(10)
    const offset = ref(0)
    const total = ref(0)
    const totalPages = computed(() => Math.ceil(total.value / limit.value))

    // Actions
    async function fetchSequenceNumbers(params?: any) {
        loading.value = true
        error.value = null

        try {
            const result = await api.get<ListSequenceNumberResponse>('/api/v1/sequence', params)

            if (result.errorCode === '' || result.errorCode === 'OK') {
                const data = result.data
                records.value = data.records.map(item => ({
                    ...item,
                    start: item.start ?? item.currentValue,
                    separator: item.separator || 'none',
                    dateFormat: item.dateFormat || 'None'
                }))
                total.value = data.metadata.total
            } else {
                error.value = result.message
            }
        } catch (err: any) {
            error.value = err.message || 'Failed to fetch sequence numbers'
            console.error(err)
        } finally {
            loading.value = false
        }
    }

    async function fetchSequenceNumberById(id: string) {
        loading.value = true
        error.value = null

        try {
            const result = await api.get<ApiResponse<SequenceNumber>>(`/api/v1/sequence/${id}`)
            if (result.errorCode === '' || result.errorCode === 'OK') {
                const data = result.data
                currentRecord.value = {
                    ...data,
                    start: data.start ?? data.currentValue,
                    separator: data.separator || 'none',
                    dateFormat: data.dateFormat || 'None'
                }
            } else {
                error.value = result.message
            }
        } catch (err: any) {
            error.value = err.message || 'Failed to fetch sequence number'
            console.error(err)
        } finally {
            loading.value = false
        }
    }

    async function createSequenceNumber(input: CreateSequenceNumberInput) {
        loading.value = true
        error.value = null

        const payload: any = {
            name: input.name,
            entity: input.entity,
            sequenceGroupId: input.sequenceGroupId,
            description: input.description,
            prefix: input.prefix || '',
            numLength: Number(input.numLength),
            currentValue: input.currentValue ?? Number(input.start),
            suffix: input.suffix || '',
            isDefault: !!input.isDefault
        }

        if (input.dateFormat && input.dateFormat !== 'None') {
            payload.dateFormat = input.dateFormat
        }

        if (input.separator && input.separator !== 'none') {
            payload.separator = input.separator
        }

        try {
            await api.post('/api/v1/sequence', payload)
            await fetchSequenceNumbers({ limit: limit.value, offset: offset.value })
        } catch (err: any) {
            error.value = err.message || 'Failed to create sequence number'
            throw err
        } finally {
            loading.value = false
        }
    }

    async function updateSequenceNumber(id: string, input: UpdateSequenceNumberInput) {
        loading.value = true
        error.value = null

        const payload: any = {
            name: input.name,
            entity: input.entity,
            sequenceGroupId: input.sequenceGroupId,
            description: input.description,
            prefix: input.prefix || '',
            numLength: input.numLength !== undefined ? Number(input.numLength) : undefined,
            currentValue: input.currentValue ?? Number(input.start),
            suffix: input.suffix || '',
            isDefault: input.isDefault,
            status: input.status
        }

        if (input.dateFormat && input.dateFormat !== 'None') {
            payload.dateFormat = input.dateFormat
        }

        if (input.separator && input.separator !== 'none') {
            payload.separator = input.separator
        }

        try {
            await api.put(`/api/v1/sequence/${id}`, payload)
            await fetchSequenceNumbers({ limit: limit.value, offset: offset.value })
            if (currentRecord.value?.id === id) {
                await fetchSequenceNumberById(id)
            }
        } catch (err: any) {
            error.value = err.message || 'Failed to update sequence number'
            throw err
        } finally {
            loading.value = false
        }
    }

    async function deleteSequenceNumber(id: string) {
        loading.value = true
        error.value = null

        try {
            await api.delete(`/api/v1/sequence/${id}`)
            await fetchSequenceNumbers({ limit: limit.value, offset: offset.value })
        } catch (err: any) {
            error.value = err.message || 'Failed to delete sequence number'
            throw err
        } finally {
            loading.value = false
        }
    }

    // Groups
    async function fetchSequenceGroups() {
        // Group loading can be separate or shared. Sharing for now.
        // loading.value = true 
        try {
            const result = await api.get<ListSequenceGroupResponse>('/api/v1/sequence-group')
            if (result.errorCode === '' || result.errorCode === 'OK') {
                const data = result.data
                groups.value = data.records
                total.value = data.metadata.total
            }
        } catch (err: any) {
            console.error('Failed to fetch groups', err)
        }
    }

    async function createSequenceGroup(input: CreateSequenceGroupInput) {
        loading.value = true
        try {
            const result = await api.post<ApiResponse<SequenceGroup>>('/api/v1/sequence-group', input)
            await fetchSequenceGroups()
            return result.data
        } finally {
            loading.value = false
        }
    }

    async function fetchEntities() {
        try {
            const result = await api.get<ApiResponse<SystemSetting[]>>('/api/v1/system-setting', { keys: 'SEQUENCE_ENTITY' })
            if (result.errorCode === '' || result.errorCode === 'OK') {
                entities.value = result.data
            }
        } catch (err: any) {
            console.error('Failed to fetch sequence entities', err)
        }
    }

    return {
        records,
        groups,
        currentRecord,
        entities,
        loading,
        error,
        limit,
        offset,
        total,
        totalPages,
        fetchSequenceNumbers,
        fetchSequenceNumberById,
        createSequenceNumber,
        updateSequenceNumber,
        deleteSequenceNumber,
        fetchSequenceGroups,
        createSequenceGroup,
        fetchEntities
    }
})
