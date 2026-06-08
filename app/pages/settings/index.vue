<template>
    <Shell>
        <template #header-list>
            <PageHeaderList :title="t('sidebar.settings')" :description="t('settings.manage_description')"
                :label="authStore.can('setting.create') ? t('settings.add_setting') : undefined"
                :loading="settingsStore.loading" @add="openCreateModal" />
        </template>

        <GlobalTable :data="settingsStore.settings" :columns="columns" :loading="settingsStore.loading" enable-search
            :on-edit="openEditModal" :row-count="settingsStore.totalCount" :page-index="pagination.pageIndex"
            :page-size="pagination.pageSize" :manual-pagination="true" @pagination-change="handlePaginationChange"
            @search="handleSearch" />

        <!-- Setting Edit Modal -->
        <FormModal v-model:open="showModal" :title="isEditing ? t('settings.edit_title') : t('settings.create_title')"
            :description="isEditing ? t('settings.edit_description', { name: selectedSetting?.name }) : t('settings.create_description')"
            :mode="isEditing ? 'edit' : 'create'" :loading="settingsStore.loading" @save="handleSave">

            <div v-if="isEditing" class="space-y-1">
                <span class="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{{
                    t('settings.key')
                    }}</span>
                <p class="font-mono text-sm bg-muted p-2 rounded-md border">{{ selectedSetting?.slug }}</p>
            </div>

            <template v-else>
                <FormField :label="t('common.name')" :form="form" name="name"
                    :placeholder="t('settings.placeholder_name')" required :error="errors.name" />
                <FormField :label="t('settings.key')" :form="form" name="slug"
                    :placeholder="t('settings.placeholder_slug')" required :error="errors.slug" />
            </template>

            <FormField :label="t('settings.value')" :form="form" name="value"
                :placeholder="t('settings.placeholder_value')" required :error="errors.value" />

            <!-- Status Selection -->
            <FormStatusSelect v-model="form.status" :label="t('common.status')" />
        </FormModal>
    </Shell>
</template>

<script setup lang="ts">
import { ref, onMounted, h, computed, watch } from 'vue'
import { useSettingsStore } from '@/stores/settings'
import { useAuthStore } from '@/stores/auth'
import GlobalTable from '@/components/ui/data-table/GlobalTable.vue'
import Shell from '@/components/layout/Shell.vue'
import PageHeaderList from '@/components/layout/PageHeaderList.vue'
import FormModal from '@/components/form/FormModal.vue'
import FormField from '@/components/form/FormField.vue'
import FormStatusSelect from '@/components/form/FormStatusSelect.vue'
import StatusBadge from '@/components/ui/badge/StatusBadge.vue'
import { showSuccessToast } from '@/utils/toast'
import type { SystemSetting, SettingUpdatePayload, SettingCreatePayload } from '@/types'
import type { ColumnDef } from '@tanstack/vue-table'
import { useI18n } from 'vue-i18n'
import { settingSchema } from '@/schemas/setting'

const { t } = useI18n()

const settingsStore = useSettingsStore()
const authStore = useAuthStore()

const pagination = ref({
    pageIndex: 0,
    pageSize: 10
})
const searchQuery = ref('')

definePageMeta({
    permission: 'setting.view'
})

// State
const showModal = ref(false)
const selectedSetting = ref<SystemSetting | null>(null)
const form = ref({
    name: '',
    slug: '',
    value: '',
    status: 1
})

const errors = ref<Record<string, string>>({})
const isSubmitted = ref(false)

// Validation Logic
const validateForm = () => {
    if (!isSubmitted.value) return true
    errors.value = {}
    const result = settingSchema.safeParse(form.value)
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

const isEditing = computed(() => !!selectedSetting.value)

// Watch for modal open to populate form
watch(showModal, (newVal) => {
    if (newVal) {
        errors.value = {}
        isSubmitted.value = false
        if (selectedSetting.value) {
            form.value = {
                name: selectedSetting.value.name,
                slug: selectedSetting.value.slug,
                value: selectedSetting.value.value,
                status: selectedSetting.value.status ?? 1
            }
        } else {
            form.value = {
                name: '',
                slug: '',
                value: '',
                status: 1
            }
        }
    }
})

// Define Columns
const columns: ColumnDef<SystemSetting>[] = [
    {
        accessorKey: 'name',
        header: t('common.name'),
        cell: ({ row }) => h('div', { class: 'font-medium' }, row.getValue('name')),
    },
    {
        accessorKey: 'slug',
        header: t('settings.key'),
        cell: ({ row }) => h('div', { class: 'font-mono text-xs text-muted-foreground' }, row.getValue('slug')),
    },
    {
        accessorKey: 'value',
        header: t('settings.value'),
        cell: ({ row }) => h('div', { class: 'max-w-[300px] truncate italic' }, row.getValue('value') || '-'),
    },
    {
        accessorKey: 'status',
        header: t('common.status'),
        cell: ({ row }) => h(StatusBadge, { status: row.getValue('status') as number }),
    }
]

// Handlers
const handlePaginationChange = (p: { pageIndex: number, pageSize: number }) => {
    pagination.value = p
    fetchData()
}

const handleSearch = (s: string) => {
    searchQuery.value = s
    pagination.value.pageIndex = 0
    fetchData()
}

const fetchData = () => {
    settingsStore.fetchSettings({
        page: pagination.value.pageIndex + 1,
        limit: pagination.value.pageSize,
        search: searchQuery.value
    })
}

const openCreateModal = () => {
    if (!authStore.can('setting.create')) return
    selectedSetting.value = null
    showModal.value = true
}

const openEditModal = (setting: SystemSetting) => {
    if (!authStore.can('setting.update')) return
    selectedSetting.value = setting
    showModal.value = true
}

const handleSave = async () => {
    isSubmitted.value = true
    if (!validateForm()) return

    try {
        if (isEditing.value && selectedSetting.value) {
            const payload: SettingUpdatePayload = {
                slug: selectedSetting.value.slug,
                value: form.value.value,
                status: form.value.status
            }
            await settingsStore.updateSetting(payload)
            showSuccessToast(t('common.toast.updated', { entity: t('common.setting') }))
            fetchData()
        } else {
            const payload: SettingCreatePayload = {
                name: form.value.name,
                slug: form.value.slug,
                value: form.value.value,
                status: form.value.status
            }
            await settingsStore.createSetting(payload)
            showSuccessToast(t('common.toast.created', { entity: t('common.setting') }))
            fetchData()
        }
        showModal.value = false
    } catch (err) {
        console.error(err)
    }
}

onMounted(() => {
    fetchData()
})
</script>
