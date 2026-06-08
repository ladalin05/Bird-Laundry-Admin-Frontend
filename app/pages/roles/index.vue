<template>
    <Shell>
        <template #header-list>
            <PageHeaderList title="Roles & Permissions" description="Manage user roles and their permissions"
                :label="authStore.can('roles.create') ? 'Create Role' : undefined"
                :loading="roleStore.loading" @add="openCreateModal" />
        </template>

        <GlobalTable :data="roleStore.allRoles" :columns="columns" :loading="roleStore.loading" enable-search
            :on-edit="openEditPage" :on-delete="handleDelete" :on-activate="handleActivate"
            :on-deactivate="handleDeactivate" />

        <!-- Role Create/Edit Modal -->
        <FormModal v-model:open="showModal" :title="isEditing ? t('role.edit_role') : t('role.create_role')"
            :description="isEditing ? t('role.edit_description') : t('role.create_description')"
            :mode="isEditing ? 'edit' : 'create'" :loading="roleStore.loading" @save="handleSave">
            <FormField :label="t('role.name')" :form="form" name="name" placeholder="e.g., Administrator" required
                :error="errors.name" />
            <FormField :label="t('role.slug')" :form="form" name="slug" placeholder="e.g., admin" required
                :error="errors.slug" />
            <FormField :label="t('role.description_field')" :form="form" name="description"
                placeholder="Describe the role and its purpose..." component-type="textarea"
                :error="errors.description" />
            <FormStatusSelect v-model="form.status" :label="t('role.status')" />
        </FormModal>
    </Shell>
</template>

<script setup lang="ts">
import { ref, onMounted, h, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useRoleStore } from '@/stores/role'
import GlobalTable from '@/components/ui/data-table/GlobalTable.vue'
import Shell from '@/components/layout/Shell.vue'
import PageHeaderList from '@/components/layout/PageHeaderList.vue'
import FormModal from '@/components/form/FormModal.vue'
import FormField from '@/components/form/FormField.vue'
import FormStatusSelect from '@/components/form/FormStatusSelect.vue'
import StatusBadge from '@/components/ui/badge/StatusBadge.vue'
import { showSuccessToast } from '@/utils/toast'
import type { Role, RoleCreatePayload, RoleUpdatePayload } from '@/types'
import type { ColumnDef } from '@tanstack/vue-table'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { roleSchema } from '@/schemas/role'

definePageMeta({
    permission: 'roles.view'
})

const { t } = useI18n()
const router = useRouter()
const roleStore = useRoleStore()
const authStore = useAuthStore()

// State
const showModal = ref(false)
const selectedRole = ref<Role | null>(null)
const form = ref({
    name: '',
    slug: '',
    description: '',
    status: 1
})

const errors = ref<Record<string, string>>({})
const isSubmitted = ref(false)

// Validation Logic
const validateForm = () => {
    if (!isSubmitted.value) return true
    errors.value = {}
    const result = roleSchema.safeParse(form.value)
    if (!result.success) {
        result.error.issues.forEach(issue => {
            const path = issue.path[0] as string
            if (!errors.value[path]) {
                errors.value[path] = t(issue.message)
            }
        })
        return false
    }
    return true
}

watch(form, validateForm, { deep: true })

// Computed
const isEditing = computed(() => !!selectedRole.value)

// Watch for modal open to reset/populate form
watch(showModal, (newVal) => {
    if (newVal) {
        errors.value = {}
        isSubmitted.value = false
        if (selectedRole.value) {
            form.value = {
                name: selectedRole.value.name,
                slug: selectedRole.value.slug,
                description: selectedRole.value.description || '',
                status: selectedRole.value.status ?? 1
            }
        } else {
            form.value = { name: '', slug: '', description: '', status: 1 }
        }
    }
})

// Auto-generate slug from name
watch(() => form.value.name, (newName) => {
    if (!isEditing.value && newName) {
        form.value.slug = newName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
    }
})

// Define Columns
const columns: ColumnDef<Role>[] = [
    {
        accessorKey: 'name',
        header: t('role.name'),
        cell: ({ row }) => h('div', { class: 'font-medium' }, row.getValue('name')),
    },
    {
        accessorKey: 'slug',
        header: t('role.slug'),
        cell: ({ row }) => h('div', { class: 'font-mono text-sm text-muted-foreground' }, row.getValue('slug')),
    },
    {
        accessorKey: 'status',
        header: t('common.status'),
        cell: ({ row }) => h(StatusBadge, { status: row.getValue('status') as number }),
    }
]

// Handlers
const openCreateModal = () => {
    selectedRole.value = null
    showModal.value = true
}

const openEditPage = (role: Role) => {
    // Navigate to role detail page for editing permissions
    router.push(`/roles/${role.id}`)
}

const handleSave = async () => {
    isSubmitted.value = true
    if (!validateForm()) return

    try {
        if (isEditing.value && selectedRole.value) {
            const payload: RoleUpdatePayload = {
                id: selectedRole.value.id,
                name: form.value.name,
                slug: form.value.slug,
                description: form.value.description,
                status: form.value.status
            }
            await roleStore.updateRole(payload)
            showSuccessToast(t('common.toast.updated', { entity: t('role.name') }))
        } else {
            const payload: RoleCreatePayload = {
                name: form.value.name,
                slug: form.value.slug,
                description: form.value.description,
                status: form.value.status
            }
            await roleStore.createRole(payload)
            showSuccessToast(t('common.toast.created', { entity: t('role.name') }))
        }
        showModal.value = false
    } catch {
        // Error handled by store
    }
}

const handleDelete = async (role: Role) => {
    const confirmed = await confirmAction({
        title: t('common.confirm_delete') || 'Confirm Deletion',
        description: `Are you sure you want to delete "${role.name}"? This action cannot be undone.`,
        confirmText: 'Delete',
        variant: 'destructive'
    })

    if (confirmed) {
        try {
            await roleStore.deleteRole(role.id)
            showSuccessToast(t('common.toast.deleted', { entity: 'Role' }))
        } catch {
            // Handled by store
        }
    }
}

const handleActivate = async (role: Role) => {
    try {
        const payload: RoleUpdatePayload = {
            id: role.id,
            name: role.name,
            slug: role.slug,
            description: role.description,
            status: 1
        }
        await roleStore.updateRole(payload)
        showSuccessToast(t('common.toast.updated', { entity: 'Role' }))
    } catch { /* error handled by store */ }
}

const handleDeactivate = async (role: Role) => {
    try {
        const payload: RoleUpdatePayload = {
            id: role.id,
            name: role.name,
            slug: role.slug,
            description: role.description,
            status: 0
        }
        await roleStore.updateRole(payload)
        showSuccessToast(t('common.toast.updated', { entity: 'Role' }))
    } catch { /* error handled by store */ }
}

onMounted(() => {
    roleStore.fetchRoles()
})
</script>
