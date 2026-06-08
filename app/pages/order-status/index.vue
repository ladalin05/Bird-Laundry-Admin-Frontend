<script setup lang="ts">
// ============================================================
// IMPORTS
// ============================================================
import { ref, onMounted, h, watch } from 'vue'
import { useApi } from '@/utils/api'
import { useToast } from '@/composables/useToast'
import { Plus } from 'lucide-vue-next'
import GlobalTable from '@/components/ui/data-table/GlobalTable.vue'
import Shell from '@/components/layout/Shell.vue'
import CMSDialog from '@/components/cms/CMSDialog.vue'
import OrderStatusForm from '@/components/form/OrderStatusForm.vue'
import StatusBadge from '@/components/ui/badge/StatusBadge.vue'
import { confirmAction } from '@/utils/alert'
import { Button } from '@/components/ui/button'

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

const order_statuses = ref<any[]>([])

const emptyForm = () => ({
  id:         undefined as string | undefined,
  slug:       '',
  icon:       '',
  label:      '',
  sort_order: 0,
  status:     1,
})

const form = ref(emptyForm())


// ============================================================
// TABLE COLUMNS
// ============================================================
const columns = [
  {
    accessorKey: 'slug',
    header: 'Slug',
    cell: ({ row }: any) => h('div', { class: 'font-mono text-xs text-slate-500 tracking-tight' }, row.getValue('slug')),
  },
  {
    accessorKey: 'label',
    header: 'Label',
    cell: ({ row }: any) => {
      return h('div', {}, [
        h('div', { class: 'font-medium text-slate-900' }, row.getValue('label') || '—'),
        h('div', { class: 'text-[10px] text-slate-400 uppercase tracking-tighter' }, 'English Base'),
      ])
    },
  },
  {
    accessorKey: 'localizations',
    header: 'Localizations',
    cell: ({ row }: any) => {
      const trans = row.original.translations || []
      const hasEn = trans.some((t: any) => t.lang_code === 'en' && t.label)
      const hasKm = trans.some((t: any) => t.lang_code === 'km' && t.label)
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
    accessorKey: 'icon',
    header: 'Icon',
    cell: ({ row }: any) => row.getValue('icon')
      ? h('div', { class: 'text-sm text-slate-700 font-mono' }, row.getValue('icon'))
      : h('span', { class: 'text-slate-400 text-xs italic' }, '—'),
  },
  {
    accessorKey: 'sort_order',
    header: 'Sort Order',
    cell: ({ row }: any) => h('div', { class: 'text-sm text-slate-700' }, row.getValue('sort_order')),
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
const fetchOrderStatuses = async () => {
  isLoading.value = true
  try {
    const res = await api.get(`/api/v1/operation/order-status?lang=${selectedLang.value}`) as any
    if (res.success) order_statuses.value = res.data
  } catch (err: any) {
    toastError('Failed to fetch Order Statuses', err.message)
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
      `/api/v1/operation/order-status/${selectedId.value}?lang=${selectedLang.value}`
    ) as any
    if (res.success) {
      const d = res.data
      form.value = {
        id:         d.id,
        slug:       d.slug        || '',
        icon:       d.icon        || '',
        label:      d.label       || '',
        sort_order: Number(d.sort_order),
        status:     Number(d.status),
      }
    }
  } catch (err: any) {
    toastError('Failed to fetch order status', err.message)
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
      await api.post('/api/v1/operation/order-status', {
        ...form.value,
        langCode: selectedLang.value,
      })
      success('Created', 'New order status added successfully')
      isModalOpen.value = false
    } else {
      await api.put(`/api/v1/operation/order-status/${selectedId.value}`, {
        ...form.value,
        langCode: selectedLang.value,
      })
      success('Updated', `Order status saved [${selectedLang.value.toUpperCase()}]`)
    }

    isModalOpen.value = false
    fetchOrderStatuses()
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
    description: 'Are you sure you want to delete this order status?',
    confirmText: 'Delete',
    variant: 'destructive',
  })
  if (!confirmed) return

  try {
    await api.delete(`/api/v1/operation/order-status/${row.id}`)
    success('Deleted', 'Order status removed successfully')
    fetchOrderStatuses()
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
onMounted(fetchOrderStatuses)
</script>

<template>
  <Shell>
    <div class="space-y-6">

      <!-- HEADER -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900">Order Statuses</h1>
          <p class="text-sm text-slate-500 mt-1">Manage the order status labels displayed across the platform.</p>
        </div>
        <Button
          class="bg-primary hover:bg-primary/90 rounded-xl px-6 h-10 transition-all font-bold tracking-tight text-sm shadow-sm border-none shadow-primary/20"
          @click="handleCreate"
        >
          <Plus class="w-4 h-4 mr-2" />
          Add New Status
        </Button>
      </div>

      <!-- TABLE -->
      <GlobalTable
        :data="order_statuses"
        :columns="columns"
        :loading="isLoading"
        :on-edit="(row) => handleEdit(row, 'en')"
        :on-delete="handleDelete"
      />

      <!-- DIALOG -->
      <CMSDialog
        v-model:open="isModalOpen"
        v-model:lang="selectedLang"
        title="Order Status"
        :mode="modalMode"
        :loading="isSaving"
        @save="handleSave"
      >
        <OrderStatusForm
          v-model="form"
          :selected-lang="selectedLang"
        />
      </CMSDialog>

    </div>
  </Shell>
</template>