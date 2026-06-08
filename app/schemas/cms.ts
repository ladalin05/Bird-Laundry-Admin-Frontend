import { z } from 'zod'

// ─── Hero ─────────────────────────────────────────────────────────────────────

export const heroSchema = z.object({
    badge: z.string().min(1, 'Badge text is required'),
    title_main: z.string().min(1, 'Main title is required'),
    title_highlight: z.string().min(1, 'Title highlight is required'),
    subtitle: z.string().min(1, 'Subtitle is required'),
    request_pickup_text: z.string().min(1, 'Primary button text is required'),
    view_pricing_text: z.string().min(1, 'Secondary button text is required'),
    image_url: z.string().optional(),
})

export type HeroFormValues = z.infer<typeof heroSchema>

// ─── Services ─────────────────────────────────────────────────────────────────

export const serviceSchema = z.object({
    icon: z.string().min(1, 'Icon is required'),
    title: z.string().min(1, 'Title is required'),
    description: z.string().min(1, 'Description is required'),
    sort_order: z.coerce.number().int().min(0).optional(),
})

export type ServiceFormValues = z.infer<typeof serviceSchema>

// ─── Additional Services ──────────────────────────────────────────────────────

export const additionalServiceSchema = z.object({
    icon:       z.string().max(100).nullable().optional(),
    sort_order: z.coerce.number().int().min(0).default(0),
    langCode:   z.string().min(1, 'Language code is required'),
    name:       z.string().min(1, 'Service name is required').max(255),
    price:      z.string().min(1, 'Price is required').max(100),
});

export type AdditionalServiceFormValues = z.infer<typeof additionalServiceSchema>
