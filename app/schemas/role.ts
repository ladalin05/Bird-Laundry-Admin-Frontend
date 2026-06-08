import { z } from 'zod'

export const roleSchema = z.object({
    name: z.string().min(1, 'common.validation.required'),
    slug: z.string().min(1, 'common.validation.required'),
    description: z.string().optional(),
    status: z.coerce.number().optional(),
})

export type RoleFormValues = z.infer<typeof roleSchema>
