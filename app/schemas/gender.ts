import { z } from 'zod'

export const genderSchema = z.object({
    name_km: z.string().min(1, 'common.validation.required'),
    name_en: z.string().min(1, 'common.validation.required'),
    status: z.coerce.number().optional(),
})

export type GenderFormValues = z.infer<typeof genderSchema>
