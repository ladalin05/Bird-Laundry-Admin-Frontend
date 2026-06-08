import { z } from 'zod'

export const testParameterSchema = z.object({
    public_service_code: z.number().int().min(100000000, 'validation.digits_9_to_10').max(9999999999, 'validation.digits_9_to_10'),
    name_km: z.string().min(1, 'validation.required'),
    name_en: z.string().min(1, 'validation.required'),
    type_id: z.number().int().min(1, 'validation.required'),
    price: z.number().int().min(0, 'validation.required'),
    process_time: z.number().int().min(0, 'validation.required'),
    status: z.number().int().min(0).max(1).default(1),
})

export type TestParameterForm = z.infer<typeof testParameterSchema>
