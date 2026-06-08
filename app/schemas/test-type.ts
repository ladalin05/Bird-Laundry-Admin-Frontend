import { z } from 'zod'

export const testTypeSchema = z.object({
    name_km: z.string().min(1, 'validation.required'),
    name_en: z.string().min(1, 'validation.required'),
    status: z.number().int().min(0).max(1).default(1),
})

export type TestTypeForm = z.infer<typeof testTypeSchema>
