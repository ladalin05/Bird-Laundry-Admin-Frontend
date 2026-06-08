import { z } from 'zod'

export const standardEbookSchema = z.object({
    name: z.string().min(1, 'common.validation.required'),
    number_of_pages: z.coerce.number().min(1, 'common.validation.required'),
    cs_number: z.string().min(1, 'common.validation.required'),
    year_of_approval: z.coerce.number().int().min(1900, 'common.validation.invalidYear').max(2100, 'common.validation.invalidYear').optional().nullable(),
    year_of_revision: z.coerce.number().int().min(1900, 'common.validation.invalidYear').max(2100, 'common.validation.invalidYear').optional().nullable(),
    code: z.string().optional().nullable(),
    category: z.string().min(1, 'common.validation.required'),
    service_id: z.coerce.number().min(1, 'common.validation.required'),
    template_name: z.string().optional().nullable(),
    status: z.coerce.number().optional(),
}).refine(data => {
    if (data.year_of_approval && data.year_of_revision) {
        return data.year_of_revision >= data.year_of_approval
    }
    return true
}, {
    message: 'common.validation.revisionYearEarlier',
    path: ['year_of_revision']
})

export type StandardEbookFormValues = z.infer<typeof standardEbookSchema>
