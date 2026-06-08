export interface Translation {
    language_code: string;
}

export interface BannerTranslation extends Translation {
    title: string;
}

export interface Banner {
    id: number;
    hash: string;
    image_url: string;
    status: number;
    translations: BannerTranslation[];
}

export interface NewsTranslation extends Translation {
    title: string;
    content: string;
}

export interface News {
    id: number;
    hash: string;
    image_url?: string;
    status: number;
    translations: NewsTranslation[];
}

export interface ServiceTranslation extends Translation {
    name: string;
}

export interface Service {
    id: number;
    hash: string;
    category_id?: number;
    price_cold?: number;
    price_warm?: number;
    price_hot?: number;
    price_dry?: number;
    status: number;
    translations: ServiceTranslation[];
    category?: ServiceCategory;
}

export interface ServiceCategoryTranslation extends Translation {
    name: string;
    description?: string;
}

export interface ServiceCategory {
    id: number;
    hash: string;
    image_url?: string;
    status: number;
    translations: ServiceCategoryTranslation[];
    services?: Service[];
}

export interface FaqTranslation extends Translation {
    question: string;
    answer: string;
}

export interface Faq {
    id: number;
    hash: string;
    order: number;
    status: number;
    translations: FaqTranslation[];
}

export interface TestimonialTranslation extends Translation {
    content: string;
}

export interface Testimonial {
    id: number;
    hash: string;
    name: string;
    avatar_url?: string;
    rating: number;
    status: number;
    translations: TestimonialTranslation[];
}


export interface GuideTranslation extends Translation {
    title: string;
    description?: string;
}

export interface Guide {
    id: number;
    hash: string;
    image_url?: string;
    type?: string;
    status: number;
    translations: GuideTranslation[];
}

export interface AdditionalService {
    id: number;
    icon?: string;
    sort_order: number;
    langCode: string;
    name: string;
    price: string;
}