import { z } from 'zod'

export const provinceSchema = z.object({
    code: z.coerce.number().min(1, 'common.validation.validNumber'),
    name: z.string().optional(),
    name_km: z.string().min(1, 'common.validation.required'),
    name_en: z.string().min(1, 'common.validation.required'),
    type_en: z.string().min(1, 'common.validation.required'),
    type_km: z.string().min(1, 'common.validation.required'),
    status: z.coerce.number().optional(),
})

export const districtSchema = z.object({
    code: z.coerce.number().min(1, 'common.validation.validNumber'),
    name: z.string().optional(),
    name_km: z.string().min(1, 'common.validation.required'),
    name_en: z.string().min(1, 'common.validation.required'),
    type_en: z.string().min(1, 'common.validation.required'),
    type_km: z.string().min(1, 'common.validation.required'),
    province_id: z.coerce.number().min(1, 'common.validation.required'),
    status: z.coerce.number().optional(),
})

export const communeSchema = z.object({
    code: z.coerce.number().min(1, 'common.validation.validNumber'),
    name: z.string().optional(),
    name_km: z.string().min(1, 'common.validation.required'),
    name_en: z.string().min(1, 'common.validation.required'),
    type_en: z.string().min(1, 'common.validation.required'),
    type_km: z.string().min(1, 'common.validation.required'),
    district_id: z.coerce.number().min(1, 'common.validation.required'),
    status: z.coerce.number().optional(),
})

export const villageSchema = z.object({
    code: z.coerce.number().min(1, 'common.validation.validNumber'),
    name_km: z.string().min(1, 'common.validation.required'),
    name_en: z.string().min(1, 'common.validation.required'),
    commune_id: z.coerce.number().optional().nullable(),
    status: z.coerce.number().optional(),
})

export type ProvinceFormValues = z.infer<typeof provinceSchema>
export type DistrictFormValues = z.infer<typeof districtSchema>
export type CommuneFormValues = z.infer<typeof communeSchema>
export type VillageFormValues = z.infer<typeof villageSchema>
