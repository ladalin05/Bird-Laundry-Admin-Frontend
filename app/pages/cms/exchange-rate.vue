<script setup lang="ts">
import { ref, onMounted, h } from 'vue'
import { useApi } from '@/utils/api'
import { useToast } from '@/composables/useToast'
import { Plus } from 'lucide-vue-next'
import GlobalTable from '@/components/ui/data-table/GlobalTable.vue'
import Shell from '@/components/layout/Shell.vue'
import CMSDialog from '@/components/cms/CMSDialog.vue'
import StatusBadge from '@/components/ui/badge/StatusBadge.vue'
import ExchangeRateForm from '@/components/form/ExchangeRateForm.vue'
import { confirmAction } from '@/utils/alert'
import { Button } from '@/components/ui/button'

definePageMeta({
  layout: 'default'
})

// ============================================================
// COMPOSABLES
// ============================================================
const api = useApi()
const { success, error: toastError } = useToast()

// ============================================================
// STATE
// ============================================================
const isLoading   = ref(true)
const isSaving    = ref(false)
const isModalOpen = ref(false)
const modalMode   = ref<'create' | 'edit'>('create')
const selectedId  = ref<string | null>(null)

const exchangeRates = ref<any[]>([])

const emptyForm = () => ({
  id:             undefined as string | undefined,
  from_currency:  'KHR',
  to_currency:    'USD',
  slug:           'khr-usd',       // ✅ default slug
  rate:           0,
  effective_date: '',
})

const form = ref(emptyForm())

// ============================================================
// TABLE COLUMNS
// ============================================================
const columns = [
  {
    accessorKey: 'from_currency',
    header: 'From',
    cell: ({ row }: any) =>
      h('span', { class: 'font-semibold text-slate-800' }, row.getValue('from_currency')),
  },
  {
    accessorKey: 'to_currency',
    header: 'To',
    cell: ({ row }: any) =>
      h('span', { class: 'font-semibold text-slate-800' }, row.getValue('to_currency')),
  },
  {
    accessorKey: 'slug',
    header: 'Slug',
    cell: ({ row }: any) =>
      h('span', { class: 'text-xs font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-600' },
        row.getValue('slug') || '—'
      ),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }: any) => h(StatusBadge, { status: row.original.slug != null ? 1 : 0 }),
  },
  {
    accessorKey: 'rate',
    header: 'Rate',
    cell: ({ row }: any) =>
      h('span', { class: 'text-sm text-slate-700' },
        Number(row.getValue('rate')).toFixed(2)
      ),
  },
  {
    accessorKey: 'effective_date',
    header: 'Effective Date',
    cell: ({ row }: any) => {
      const date = row.getValue('effective_date')
      return h('span', { class: 'text-sm text-slate-500' },
        date ? new Date(date).toLocaleDateString() : '—'
      )
    },
  },
]

// ============================================================
// FETCH
// ============================================================
const fetchExchangeRates = async () => {
  isLoading.value = true
  try {
    const res = await api.get('/api/v1/cms/exchange-rate') as any
    if (res.success) exchangeRates.value = res.data ? [res.data] : []
  } catch (err: any) {
    toastError('Failed to fetch exchange rate', err.message)
  } finally {
    isLoading.value = false
  }
}

// ============================================================
// CREATE
// ============================================================
const handleCreate = () => {
  modalMode.value   = 'create'
  selectedId.value  = null
  form.value        = emptyForm()
  isModalOpen.value = true
}

// ============================================================
// EDIT
// ============================================================
const handleEdit = (row: any) => {
  modalMode.value  = 'edit'
  selectedId.value = row.id
  form.value = {
    id:             row.id,
    from_currency:  row.from_currency,
    to_currency:    row.to_currency,
    slug:           row.slug,           // ✅ load slug
    rate:           Number(row.rate),
    effective_date: row.effective_date?.slice(0, 10) ?? '',
  }
  isModalOpen.value = true
}

// ============================================================
// SAVE
// ============================================================
const handleSave = async () => {
  isSaving.value = true
  try {
    if (modalMode.value === 'create') {
      await api.post('/api/v1/cms/exchange-rate', form.value)
      success('Created', 'Exchange rate added successfully')
    } else {
      await api.put(`/api/v1/cms/exchange-rate/${selectedId.value}`, form.value)
      success('Updated', 'Exchange rate updated successfully')
    }
    isModalOpen.value = false
    fetchExchangeRates()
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
    title:       'Confirm Delete',
    description: 'Are you sure you want to delete this exchange rate?',
    confirmText: 'Delete',
    variant:     'destructive',
  })
  if (!confirmed) return

  try {
    await api.delete(`/api/v1/cms/exchange-rate/${row.id}`)
    success('Deleted', 'Exchange rate removed successfully')
    fetchExchangeRates()
  } catch (err: any) {
    toastError('Delete Failed', err.message)
  }
}

// ============================================================
// LIFECYCLE
// ============================================================
onMounted(fetchExchangeRates)
</script>

<template>
  <Shell>
    <div class="space-y-6">

      <!-- HEADER -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900">Exchange Rate</h1>
          <p class="text-sm text-slate-500 mt-1">
            Manage KHR to USD exchange rates.
          </p>
        </div>
        <Button
          class="bg-primary hover:bg-primary/90 rounded-xl px-6 h-10 font-bold text-sm shadow-sm shadow-primary/20"
          @click="handleCreate"
        >
          <Plus class="w-4 h-4 mr-2" />
          Add Rate
        </Button>
      </div>

      <!-- WARNING: no rate configured -->
      <div
        v-if="!isLoading && exchangeRates.length === 0"
        class="rounded-xl border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-700 flex items-center gap-2"
      >
        ⚠️ No exchange rate configured. Please add a KHR → USD rate before processing payments.
      </div>

      <!-- TABLE -->
      <GlobalTable
        :data="exchangeRates"
        :columns="columns"
        :loading="isLoading"
        :on-edit="handleEdit"
        :on-delete="handleDelete"
      />

      <!-- DIALOG -->
      <CMSDialog
        v-model:open="isModalOpen"
        title="Exchange Rate"
        :mode="modalMode"
        :loading="isSaving"
        @save="handleSave"
      >
        <ExchangeRateForm v-model="form" />
      </CMSDialog>

    </div>
  </Shell>
</template>