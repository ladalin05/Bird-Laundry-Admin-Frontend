export interface Role {
    id: string
    slug: string
    name: string
    description?: string
    status: number
    created_at?: string
    permission_count?: number
    role_permissions?: { permissions: Permission }[]
}

export interface RoleCreatePayload {
    slug: string
    name: string
    description?: string
    status?: number
}

export interface RoleUpdatePayload {
    id: string
    slug: string
    name: string
    description?: string
    status?: number
}

export interface RolePermissionsPayload {
    permission_ids: string[]
}

export interface Permission {
    id: string
    slug: string
    name: string
    description?: string
    status: number
    created_at?: string
}

export interface PermissionsByModule {
    [module: string]: Permission[]
}
