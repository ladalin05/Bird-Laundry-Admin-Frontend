import { z } from 'zod'

export const sequenceNumberSchema = z.object({
    name: z.string().min(1, 'common.validation.required'),
    entity: z.string().min(1, 'common.validation.required'), // applyTo
    sequenceGroupId: z.string().min(1, 'common.validation.required'), // group
    prefix: z.string().optional(),
    dateFormat: z.string().optional(),
    separator: z.string().optional(),
    start: z.coerce.number().min(0, 'common.validation.validNumber'),
    numLength: z.coerce.number().min(1, 'common.validation.required').max(20, 'common.validation.numberTooLarge'), // padding
    suffix: z.string().optional(),
    description: z.string().optional(),
    isDefault: z.boolean().optional(),
})

export const sequenceGroupSchema = z.object({
    name: z.string().min(1, 'common.validation.required'),
    description: z.string().optional(),
})

export type SequenceNumberFormValues = z.infer<typeof sequenceNumberSchema>
export type SequenceGroupFormValues = z.infer<typeof sequenceGroupSchema>
