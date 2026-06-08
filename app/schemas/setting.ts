import { z } from 'zod'

export const settingSchema = z.object({
    name: z.string().min(1, 'common.validation.required'),
    slug: z.string().min(1, 'common.validation.required'),
    value: z.string().min(1, 'common.validation.required'),
    status: z.coerce.number().optional(),
})

export type SettingFormValues = z.infer<typeof settingSchema>
