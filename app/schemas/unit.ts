import { z } from 'zod'

export const unitSchema = z.object({
    name: z.string().min(1, 'common.validation.required'),
    sort: z.coerce.number().min(1, 'common.validation.required'),
    status: z.coerce.number().optional(),
})

export type UnitFormValues = z.infer<typeof unitSchema>
