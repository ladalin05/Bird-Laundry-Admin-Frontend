export interface UserAccount {
    id: string
    name: string
    email: string
    role_id?: string | null
    status: number
    created_at: string
    updated_at: string
    roles?: {
        id: string
        name: string
        slug: string
    }
}

export interface UserCreatePayload {
    name: string
    email: string
    password?: string
    role_id: string
    status?: number
}

export interface UserUpdatePayload extends Partial<Omit<UserCreatePayload, 'password'>> {
    id: string
    password?: string
}
