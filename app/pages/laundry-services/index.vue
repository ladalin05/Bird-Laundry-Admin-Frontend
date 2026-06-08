<script setup lang="ts">
// ============================================================
// IMPORTS
// ============================================================
import { ref, onMounted, h, watch } from 'vue'
import { useApi } from '@/utils/api'
import { useToast } from '@/composables/useToast'
import { Plus, Clock } from 'lucide-vue-next'
import GlobalTable from '@/components/ui/data-table/GlobalTable.vue'
import Shell from '@/components/layout/Shell.vue'
import CMSDialog from '@/components/cms/CMSDialog.vue'
import LaundryServiceForm from '@/components/form/LaundryServiceForm.vue'
import StatusBadge from '@/components/ui/badge/StatusBadge.vue'
import { confirmAction } from '@/utils/alert'
import { Button } from '@/components/ui/button'
import { formatUSD } from '@/utils/currencyUtils'

definePageMeta({
  layout: 'default'
})

// ============================================================
// COMPOSABLES & PLUGINS
// ============================================================
const api = useApi()
const { success, error: toastError } = useToast()


// ============================================================
// STATE
// ============================================================
const isLoading    = ref(true)
const isSaving     = ref(false)
const isModalOpen  = ref(false)
const modalMode    = ref<'create' | 'edit'>('create')
const selectedId   = ref<string | null>(null)
const selectedLang = ref('en')

const laundry_services = ref<any[]>([])

const emptyForm = () => ({
  id:             undefined as string | undefined,
  name:           '',
  base_price_1kg: '',
  currency:       'USD',
  discount:       '',
  is_express:     0,
  duration_hours: 24,
  wash_type:      'WF' as 'WF' | 'WI',
  status:         1,
})

const form = ref(emptyForm())


// ============================================================
// HELPERS
// ============================================================
const formatDuration = (hours: number) => {
  if (hours >= 24) {
    const days = hours / 24
    return `${days} day${days > 1 ? 's' : ''}`
  }
  return `${hours} hr${hours > 1 ? 's' : ''}`
}


// ============================================================
// TABLE COLUMNS
// ============================================================
const columns = [
  {
    accessorKey: 'name',
    header: 'Service Name',
    cell: ({ row }: any) => {
      const en = row.original.translations?.find((t: any) => t.lang_code === 'en')
      return h('div', {}, [
        h('div', { class: 'font-medium text-slate-900' }, en?.name || row.getValue('name') || '—'),
        h('div', { class: 'text-[10px] text-slate-400 uppercase tracking-tighter' }, 'English Base'),
      ])
    },
  },
  {
    accessorKey: 'localizations',
    header: 'Localizations',
    cell: ({ row }: any) => {
      const trans = row.original.translations || []
      const hasEn = trans.some((t: any) => t.lang_code === 'en' && t.name)
      const hasKm = trans.some((t: any) => t.lang_code === 'km' && t.name)
      return h('div', { class: 'flex items-center gap-1.5' }, [
        h('div', {
          class: `px-1.5 py-0.5 rounded text-[8px] font-black border tracking-tighter ${
            hasEn ? 'bg-blue-50 text-blue-600 border-blue-100'
                  : 'bg-slate-50 text-slate-300 border-slate-100 opacity-40'
          }`
        }, 'EN'),
        h('div', {
          class: `px-1.5 py-0.5 rounded text-[8px] font-black border tracking-tighter ${
            hasKm ? 'bg-purple-50 text-purple-600 border-purple-100'
                  : 'bg-slate-50 text-slate-300 border-slate-100 opacity-40'
          }`
        }, 'KM'),
      ])
    },
  },
  {
    accessorKey: 'wash_type',
    header: 'Wash Type',
    cell: ({ row }: any) => {
      const wt = row.getValue('wash_type')
      return h('div', {
        class: `px-2 py-0.5 rounded text-[10px] font-bold w-fit border ${
          wt === 'WF'
            ? 'bg-blue-50 text-blue-600 border-blue-100'
            : 'bg-violet-50 text-violet-600 border-violet-100'
        }`
      }, wt === 'WF' ? 'Wash & Fold' : 'Wash & Iron')
    },
  },
  {
    accessorKey: 'base_price_1kg',
    header: 'Base Price (1kg)',
    cell: ({ row }: any) => {
      const price = Number(row.getValue('base_price_1kg'))
      const currency = row.original.currency || 'USD'
      const symbol = currency === 'KHR' ? '៛' : '$'
      return h('div', { class: 'text-sm font-medium text-slate-700' }, `${symbol}${price.toFixed(2)}/kg`)
    },
  },
  {
    accessorKey: 'currency',
    header: 'Currency',
    cell: ({ row }: any) => {
      const c = row.getValue('currency') || 'USD'
      const isUSD = c === 'USD'
      return h('div', {
        class: `px-2 py-0.5 rounded text-[10px] font-bold w-fit border ${
          isUSD
            ? 'bg-green-50 text-green-600 border-green-100'
            : 'bg-purple-50 text-purple-600 border-purple-100'
        }`
      }, c)
    },
  },
  {
    accessorKey: 'discount',
    header: 'Discount',
    cell: ({ row }: any) => {
      const d = row.getValue('discount')
      if (!d || Number(d) === 0) return h('span', { class: 'text-slate-300 text-xs italic' }, '—')
      return h('div', {
        class: 'px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 w-fit'
      }, `${Number(d)}% OFF`)
    },
  },
  {
    accessorKey: 'is_express',
    header: 'Express',
    cell: ({ row }: any) => row.getValue('is_express')
      ? h('div', { class: 'px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-100 w-fit' }, 'Express')
      : h('span', { class: 'text-slate-400 text-xs italic' }, 'Standard'),
  },
  {
    accessorKey: 'duration_hours',
    header: 'Ready In',
    cell: ({ row }: any) => {
      const hours = Number(row.getValue('duration_hours'))
      return h('div', { class: 'flex items-center gap-1.5 text-sm text-slate-600' }, [
        h(Clock, { class: 'w-3.5 h-3.5 text-slate-400' }),
        h('span', {}, formatDuration(hours)),
      ])
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }: any) => h(StatusBadge, { status: row.getValue('status') }),
  },
]


// ============================================================
// FETCH
// ============================================================
const fetchLaundryServices = async () => {
  isLoading.value = true
  try {
    const res = await api.get(`/api/v1/operation/laundry-services?lang=${selectedLang.value}`) as any
    if (res.success) laundry_services.value = res.data
  } catch (err: any) {
    toastError('Failed to fetch Laundry Services', err.message)
  } finally {
    isLoading.value = false
  }
}


// ============================================================
// CREATE
// ============================================================
const handleCreate = () => {
  modalMode.value    = 'create'
  selectedId.value   = null
  selectedLang.value = 'en'
  form.value         = emptyForm()
  isModalOpen.value  = true
}


// ============================================================
// EDIT
// ============================================================
const handleEdit = async (row: any, lang: string = 'en') => {
  modalMode.value    = 'edit'
  selectedId.value   = row.id
  selectedLang.value = lang
  await refreshEditorData()
  isModalOpen.value  = true
}

const refreshEditorData = async () => {
  if (!selectedId.value) return

  isLoading.value = true
  try {
    const res = await api.get(
      `/api/v1/operation/laundry-services/${selectedId.value}?lang=${selectedLang.value}`
    ) as any
    if (res.success) {
      const d = res.data
      form.value = {
        id:             d.id,
        name:           d.name || '',
        base_price_1kg: String(d.base_price_1kg),
        currency:       d.currency || 'USD',
        discount:       d.discount != null ? String(d.discount) : '',
        is_express:     Number(d.is_express),
        duration_hours: Number(d.duration_hours) || 24,
        wash_type:      d.wash_type || 'WF',
        status:         Number(d.status),
      }
    }
  } catch (err: any) {
    toastError('Failed to fetch laundry service', err.message)
  } finally {
    isLoading.value = false
  }
}


// ============================================================
// SAVE
// ============================================================
const handleSave = async () => {
  isSaving.value = true
  try {
    if (modalMode.value === 'create') {
      await api.post('/api/v1/operation/laundry-services', {
        ...form.value,
        langCode: selectedLang.value,
      })
      success('Created', 'New laundry service added successfully')
      isModalOpen.value = false
    } else {
      await api.put(`/api/v1/operation/laundry-services/${selectedId.value}`, {
        ...form.value,
        langCode: selectedLang.value,
      })
      success('Updated', `Laundry service saved [${selectedLang.value.toUpperCase()}]`)
      isModalOpen.value = false
    }
    fetchLaundryServices()
  } catch (err: any) {
    toastError('Operation Failed', err.message)
  } finally {
    isSaving.value = false
  }
}


// ============================================================
// DELETE
// ============================================================
const handleDelete = async (row: any) => {
  const confirmed = await confirmAction({
    title: 'Confirm Delete',
    description: 'Are you sure you want to delete this laundry service?',
    confirmText: 'Delete',
    variant: 'destructive',
  })
  if (!confirmed) return

  try {
    await api.delete(`/api/v1/operation/laundry-services/${row.id}`)
    success('Deleted', 'Laundry service removed successfully')
    fetchLaundryServices()
  } catch (err: any) {
    toastError('Delete Failed', err.message)
  }
}


// ============================================================
// WATCHER — Language Switch inside Edit Modal
// ============================================================
watch(selectedLang, async () => {
  if (isModalOpen.value && selectedId.value && modalMode.value === 'edit') {
    await refreshEditorData()
  }
})


// ============================================================
// LIFECYCLE
// ============================================================
onMounted(fetchLaundryServices)
</script>

<template>
  <Shell>
    <div class="space-y-6">

      <!-- HEADER -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900">Laundry Services</h1>
          <p class="text-sm text-slate-500 mt-1">Manage the laundry service offerings displayed on the website.</p>
        </div>
        <Button
          class="bg-primary hover:bg-primary/90 rounded-xl px-6 h-10 transition-all font-bold tracking-tight text-sm shadow-sm border-none shadow-primary/20"
          @click="handleCreate"
        >
          <Plus class="w-4 h-4 mr-2" />
          Add New Service
        </Button>
      </div>

      <!-- TABLE -->
      <GlobalTable
        :data="laundry_services"
        :columns="columns"
        :loading="isLoading"
        :on-edit="(row) => handleEdit(row, 'en')"
        :on-delete="handleDelete"
      />

      <!-- DIALOG -->
      <CMSDialog
        v-model:open="isModalOpen"
        v-model:lang="selectedLang"
        title="Laundry Service"
        :mode="modalMode"
        :loading="isSaving"
        @save="handleSave"
      >
        <LaundryServiceForm
          v-model="form"
          :selected-lang="selectedLang"
        />
      </CMSDialog>

    </div>
  </Shell>
</template>