import { z } from 'zod'

export const countrySchema = z.object({
    name_km: z.string().min(1, 'common.validation.required'),
    name_en: z.string().min(1, 'common.validation.required'),
    numeric_code: z.coerce.number().min(1, 'common.validation.required'),
    standard_alpha_2: z.string().min(2, 'common.validation.required').max(2),
    standard_alpha_3: z.string().min(3, 'common.validation.required').max(3),
    status: z.coerce.number().optional(),
})

export type CountryFormValues = z.infer<typeof countrySchema>
