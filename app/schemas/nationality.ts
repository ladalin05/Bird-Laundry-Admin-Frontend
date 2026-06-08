import { z } from 'zod'

export const nationalitySchema = z.object({
    code: z.string().min(1, 'common.validation.required'),
    name: z.string().optional(),
    name_km: z.string().min(1, 'common.validation.required'),
    name_en: z.string().min(1, 'common.validation.required'),
    rank: z.coerce.number().min(0, 'common.validation.validNumber'),
    status: z.coerce.number().optional(),
})

export type NationalityFormValues = z.infer<typeof nationalitySchema>
