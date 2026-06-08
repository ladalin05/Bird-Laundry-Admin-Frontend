<template>
    <Shell>
        <template #header-list>
            <ClientOnly>
                <PageHeaderList :title="role?.name || 'Role Details'"
                    description="Manage role details and permissions" />
            </ClientOnly>
        </template>

        <Loading v-if="roleStore.loading && !role" variant="card" message="Loading role details..." />

        <FormLayout v-else-if="role">
            <!-- Left Column: Role Details -->
            <FormLayoutSide card class="lg:w-[400px]">
                <div class="space-y-4">
                    <FormField label="Name" :form="form" name="name" placeholder="e.g., Administrator" required
                        :disabled="!can('roles.update')" />

                    <FormField label="Slug" :form="form" name="slug" placeholder="e.g., admin" required
                        :disabled="!can('roles.update')" />

                    <FormField label="Description" :form="form" name="description"
                        placeholder="Describe the role and its purpose..." component-type="textarea"
                        :disabled="!can('roles.update')" class="min-h-[120px]" />

                    <FormStatusSelect v-model="form.status" :label="t('common.status')"
                        :disabled="!can('roles.update')" />

                    <div class="flex justify-end gap-3 pt-4 border-t border-slate-100">
                        <Button variant="outline" @click="router.back()" class="rounded-lg px-6">
                            {{ t('common.cancel') }}
                        </Button>
                        <Button @click="saveRoleDetails" :disabled="!can('roles.update') || roleStore.loading"
                            v-can="'roles.update'" class="rounded-lg px-8 bg-primary">
                            {{ t('common.save') }}
                        </Button>
                    </div>
                </div>
            </FormLayoutSide>

            <!-- Right Column: Permissions Matrix -->
            <FormLayoutMain>
                <PermissionMatrix :all-permissions="permissionStore.allPermissions"
                    v-model:selected-permission-ids="selectedPermissionIds" label="Permissions Management"
                    :readonly="!can('roles.update')" />
            </FormLayoutMain>
        </FormLayout>
    </Shell>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useRoleStore } from '@/stores/role'
import { usePermissionStore } from '@/stores/permission'
import { useCan } from '@/composables/useCan'
import Shell from '@/components/layout/Shell.vue'
import PageHeaderList from '@/components/layout/PageHeaderList.vue'
import FormLayout from '@/components/layout/FormLayout.vue'
import FormLayoutSide from '@/components/layout/FormLayoutSide.vue'
import FormLayoutMain from '@/components/layout/FormLayoutMain.vue'
import { Button } from '@/components/ui/button'
import FormField from '@/components/form/FormField.vue'
import FormStatusSelect from '@/components/form/FormStatusSelect.vue'
import PermissionMatrix from '@/components/role/PermissionMatrix.vue'
import { Loading } from '@/components/ui/loading'
import { showSuccessToast } from '@/utils/toast'
import type { RoleUpdatePayload, RolePermissionsPayload } from '@/types'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const roleStore = useRoleStore()
const permissionStore = usePermissionStore()
const { can } = useCan()

const id = route.params.id as string

// State
const role = computed(() => roleStore.currentRole)
const form = ref({
    name: '',
    slug: '',
    description: '',
    status: 1
})
const selectedPermissionIds = ref<string[]>([])
const isInitialLoad = ref(true)
const isSaving = ref(false)

// Watch for role data to populate form
watch(role, (newRole) => {
    if (newRole) {
        form.value = {
            name: newRole.name,
            slug: newRole.slug,
            description: newRole.description || '',
            status: newRole.status ?? 1
        }

        // Set selected permissions without triggering save
        if (newRole.role_permissions) {
            const newPermissionIds = newRole.role_permissions.map(rp => rp.permissions.id)
            selectedPermissionIds.value = newPermissionIds

            // Mark initial load as complete after a short delay
            if (isInitialLoad.value) {
                setTimeout(() => {
                    isInitialLoad.value = false
                }, 500)
            }
        }
    }
}, { immediate: true })

// Debounce timer for auto-save
let saveTimeout: NodeJS.Timeout | null = null

// Auto-save permissions when they change
watch(selectedPermissionIds, async (newIds, oldIds) => {
    // Skip if initial load, already saving, or no role
    if (isInitialLoad.value || isSaving.value || !role.value) return

    // Skip if arrays are the same (prevents unnecessary saves)
    if (oldIds && JSON.stringify(newIds.sort()) === JSON.stringify(oldIds.sort())) return

    // Skip if user doesn't have permission
    if (!can('roles.update')) return

    // Clear existing timeout
    if (saveTimeout) {
        clearTimeout(saveTimeout)
    }

    // Debounce the save to prevent rapid-fire requests
    saveTimeout = setTimeout(async () => {
        isSaving.value = true
        try {
            const permissionsPayload: RolePermissionsPayload = {
                permission_ids: newIds
            }
            await roleStore.updateRolePermissions(role.value!.id, permissionsPayload)
            showSuccessToast('Permissions updated')
        } catch (error) {
            console.error('Update role permissions error:', error)
        } finally {
            isSaving.value = false
        }
    }, 300) // 300ms debounce
}, { deep: true })

// Save role details
const saveRoleDetails = async () => {
    if (!role.value || !can('roles.update')) return

    try {
        const rolePayload: RoleUpdatePayload = {
            id: role.value.id,
            name: form.value.name,
            slug: form.value.slug,
            description: form.value.description,
            status: form.value.status
        }
        await roleStore.updateRole(rolePayload)
        showSuccessToast(t('common.toast.updated', { entity: 'Role details' }))
    } catch (error) {
        console.error('Save role details error:', error)
    }
}

onMounted(async () => {
    // Fetch role and permissions
    await Promise.all([
        roleStore.fetchRole(id),
        permissionStore.fetchPermissions({ limit: 1000 })
    ])
})
</script>
