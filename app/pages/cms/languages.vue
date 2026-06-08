<script setup lang="ts">
import { ref, onMounted, h } from 'vue'
import { useI18n } from 'vue-i18n'
import { useApi } from '@/utils/api'
import { useToast } from '@/composables/useToast'
import { Globe, Check, X } from 'lucide-vue-next'
import GlobalTable from '@/components/ui/data-table/GlobalTable.vue'
import Shell from '@/components/layout/Shell.vue'
import StatusBadge from '@/components/ui/badge/StatusBadge.vue'
import { Switch } from '@/components/ui/switch'

definePageMeta({
  layout: 'default'
})

const { t } = useI18n()
const api = useApi()
const { success, error: toastError } = useToast()

const isLoading = ref(true)
const languages = ref<any[]>([])

const columns = [
  {
    accessorKey: 'code',
    header: 'Code',
    cell: ({ row }: any) => h('div', { class: 'font-mono text-xs font-bold uppercase' }, row.getValue('code')),
  },
  {
    accessorKey: 'name',
    header: 'Language Name',
    cell: ({ row }: any) => h('div', { class: 'font-medium' }, row.getValue('name')),
  },
  {
    accessorKey: 'is_default',
    header: 'Default',
    cell: ({ row }: any) => h('div', { class: 'flex items-center justify-center' }, 
      row.getValue('is_default') 
        ? h(Check, { class: 'w-5 h-5 text-green-500' }) 
        : h(X, { class: 'w-5 h-5 text-slate-300' })
    ),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }: any) => h(StatusBadge, { status: row.getValue('status') }),
  }
]

const fetchLanguages = async () => {
  isLoading.value = true
  try {
    const response = await api.get('/api/v1/cms/languages') as any
    if (response.success) {
      languages.value = response.data
    }
  } catch (err: any) {
    toastError('Failed to fetch Languages', err.message)
  } finally {
    isLoading.value = false
  }
}

const handleToggleStatus = async (lang: any) => {
  try {
    const newStatus = lang.status === 1 ? 0 : 1
    await api.put(`/api/v1/cms/languages/${lang.id}`, { status: newStatus })
    success('Updated', `Language status changed to ${newStatus === 1 ? 'Active' : 'Inactive'}`)
    fetchLanguages()
  } catch (err: any) {
    toastError('Update Failed', err.message)
  }
}

onMounted(fetchLanguages)
</script>

<template>
  <Shell>
    <div class="space-y-6">
      <!-- header -->
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-900">CMS Languages</h1>
        <p class="text-sm text-slate-500 mt-1">Manage supported languages and their activation status across the CMS.</p>
      </div>

      <!-- table -->
      <div class="bg-white rounded-lg border shadow-sm p-1">
        <GlobalTable 
          :data="languages" 
          :columns="columns" 
          :loading="isLoading"
          :on-activate="handleToggleStatus"
          :on-deactivate="handleToggleStatus"
        />
      </div>
    </div>
  </Shell>
</template>
