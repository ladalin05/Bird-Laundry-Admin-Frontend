import type { PaginatedResponse, EntityStatus } from './common'

export interface ProductCategory {
    id: string
    name: string
    nameSec?: string
    description?: string
    status: EntityStatus
    createdAt?: string
    updatedAt?: string
}

export interface ProductBrand {
    id: string
    name: string
    description?: string
    createdAt?: string
    updatedAt?: string
}

// EntityStatus import moved to top

export interface ProductUnit {
    id: string
    name: string
    nameSec?: string
    description?: string
    status: EntityStatus
    createdAt: string
    updatedAt: string
}

export type ProductType = 'GOODS' | 'SERVICE'

export interface Product {
    id: string
    code?: string
    name: string
    nameSec?: string
    description?: string
    type: ProductType
    image?: string
    unitId?: string
    unit?: {
        id: string
        name: string
    }
    categoryId?: string
    category?: {
        id: string
        name: string
    }
    purchasePrice: number
    purchaseCcy: string
    purchaseTax: number
    price: number
    ccy: string
    tax: number
    createdAt: string
    updatedAt: string
}

export interface CreateProductInput {
    sequenceId?: string
    code?: string
    name: string
    nameSec?: string
    description?: string
    type: ProductType
    image?: string
    unitId?: string
    categoryId?: string
    purchasePrice: number
    purchaseCcy: string
    purchaseTax: number
    price: number
    ccy: string
    tax: number
}

export type UpdateProductInput = Partial<CreateProductInput>

export type ListProductResponse = PaginatedResponse<Product>
export type ListProductCategoryResponse = PaginatedResponse<ProductCategory>
export type ListProductUnitResponse = PaginatedResponse<ProductUnit>
