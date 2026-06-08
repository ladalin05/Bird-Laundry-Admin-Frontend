<script setup lang="ts">
import { ref, onMounted, h } from 'vue'
import { useApi } from '@/utils/api'
import { useToast } from '@/composables/useToast'
import { Plus, Weight } from 'lucide-vue-next'
import GlobalTable from '@/components/ui/data-table/GlobalTable.vue'
import Shell from '@/components/layout/Shell.vue'
import CMSDialog from '@/components/cms/CMSDialog.vue'
import ServiceFeeForm, { type ServiceFeeFormData } from '@/components/form/ServiceFeeForm.vue'
import StatusBadge from '@/components/ui/badge/StatusBadge.vue'
import { confirmAction } from '@/utils/alert'
import { Button } from '@/components/ui/button'

definePageMeta({ layout: 'default' })

const api = useApi()
const { success, error: toastError } = useToast()

// ── State ──────────────────────────────────────────────────────────────────

const isLoading   = ref(true)
const isSaving    = ref(false)
const isModalOpen = ref(false)
const modalMode   = ref<'create' | 'edit'>('create')
const selectedId  = ref<string | null>(null)

const serviceFees = ref<any[]>([])

const emptyForm = (): ServiceFeeFormData => ({
  min_weight: '',
  max_weight: '',
  fee:        '',
  currency:   'USD',
  status:     1,
  sort_order: '',
})

const form = ref(emptyForm())

// ── Helpers ────────────────────────────────────────────────────────────────

const formatFee = (fee: number, currency: string) => {
  if (currency === 'KHR') return `${fee.toLocaleString('en-US')}៛`
  return `$${fee.toFixed(2)}`
}

// ── Table Columns ──────────────────────────────────────────────────────────

const columns = [
  {
    accessorKey: 'min_weight',
    header: 'Weight Range',
    cell: ({ row }: any) => h('div', { class: 'flex items-center gap-1.5 text-sm font-medium text-slate-800' }, [
      h(Weight, { class: 'w-3.5 h-3.5 text-slate-400' }),
      h('span', {}, `${row.getValue('min_weight')} – ${row.original.max_weight} kg`),
    ]),
  },
  {
    accessorKey: 'fee',
    header: 'Service Fee',
    cell: ({ row }: any) => h('div', { class: 'text-sm font-bold text-slate-800' },
      formatFee(Number(row.getValue('fee')), row.original.currency)
    ),
  },
  {
    accessorKey: 'currency',
    header: 'Currency',
    cell: ({ row }: any) => {
      const c = row.getValue('currency')
      return h('div', {
        class: `px-2 py-0.5 rounded text-[10px] font-bold w-fit border ${
          c === 'KHR'
            ? 'bg-orange-50 text-orange-600 border-orange-100'
            : 'bg-emerald-50 text-emerald-600 border-emerald-100'
        }`
      }, c)
    },
  },
  {
    accessorKey: 'sort_order',
    header: 'Order',
    cell: ({ row }: any) => h('div', { class: 'text-xs text-slate-400 font-medium' }, `#${row.getValue('sort_order')}`),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }: any) => h(StatusBadge, { status: row.getValue('status') }),
  },
]

// ── Fetch ──────────────────────────────────────────────────────────────────

const fetchServiceFees = async () => {
  isLoading.value = true
  try {
    const res = await api.get('/api/v1/operation/service-fees') as any
    if (res.success) serviceFees.value = res.data
  } catch (err: any) {
    toastError('Failed to fetch service fees', err.message)
  } finally {
    isLoading.value = false
  }
}

// ── Create ─────────────────────────────────────────────────────────────────

const handleCreate = () => {
  modalMode.value   = 'create'
  selectedId.value  = null
  form.value        = emptyForm()
  isModalOpen.value = true
}

// ── Edit ───────────────────────────────────────────────────────────────────

const handleEdit = async (row: any) => {
  modalMode.value   = 'edit'
  selectedId.value  = row.id
  isLoading.value   = true
  try {
    const res = await api.get(`/api/v1/operation/service-fees/${row.id}`) as any
    if (res.success) {
      const d = res.data
      form.value = {
        min_weight: String(d.min_weight),
        max_weight: String(d.max_weight),
        fee:        String(d.fee),
        currency:   d.currency,
        status:     Number(d.status),
        sort_order: String(d.sort_order),
      }
    }
  } catch (err: any) {
    toastError('Failed to load service fee', err.message)
  } finally {
    isLoading.value = false
  }
  isModalOpen.value = true
}

// ── Save ───────────────────────────────────────────────────────────────────

const handleSave = async () => {
  isSaving.value = true
  try {
    const payload = {
      min_weight: Number(form.value.min_weight),
      max_weight: Number(form.value.max_weight),
      fee:        Number(form.value.fee),
      currency:   form.value.currency,
      status:     form.value.status,
      sort_order: Number(form.value.sort_order) || 0,
    }
    if (modalMode.value === 'create') {
      await api.post('/api/v1/operation/service-fees', payload)
      success('Created', 'Service fee added successfully')
      isModalOpen.value = false
    } else {
      await api.put(`/api/v1/operation/service-fees/${selectedId.value}`, payload)
      success('Updated', 'Service fee saved')
    }
    fetchServiceFees()
  } catch (err: any) {
    toastError('Operation Failed', err.message)
  } finally {
    isSaving.value = false
  }
}

// ── Delete ─────────────────────────────────────────────────────────────────

const handleDelete = async (row: any) => {
  const confirmed = await confirmAction({
    title: 'Confirm Delete',
    description: 'Are you sure you want to delete this service fee?',
    confirmText: 'Delete',
    variant: 'destructive',
  })
  if (!confirmed) return

  try {
    await api.delete(`/api/v1/operation/service-fees/${row.id}`)
    success('Deleted', 'Service fee removed successfully')
    fetchServiceFees()
  } catch (err: any) {
    toastError('Delete Failed', err.message)
  }
}

onMounted(fetchServiceFees)
</script>

<template>
  <Shell>
    <div class="space-y-6">

      <!-- HEADER -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900">Service Fees</h1>
          <p class="text-sm text-slate-500 mt-1">Weight-range based fees displayed on the pricing page.</p>
        </div>
        <Button
          class="bg-primary hover:bg-primary/90 rounded-xl px-6 h-10 transition-all font-bold tracking-tight text-sm shadow-sm border-none shadow-primary/20"
          @click="handleCreate"
        >
          <Plus class="w-4 h-4 mr-2" />
          Add Fee Tier
        </Button>
      </div>

      <!-- PREVIEW HINT -->
      <div class="flex items-start gap-3 px-4 py-3 rounded-xl bg-blue-50 border border-blue-100 text-sm text-blue-700">
        <Weight class="w-4 h-4 mt-0.5 shrink-0 text-blue-400" />
        <span>
          Each row defines a fee for a weight range (e.g. <strong>1–3 kg = 10,000 ៛</strong>).
          Rows are shown on the website pricing page in sort order.
        </span>
      </div>

      <!-- TABLE -->
      <GlobalTable
        :data="serviceFees"
        :columns="columns"
        :loading="isLoading"
        :on-edit="handleEdit"
        :on-delete="handleDelete"
      />

      <!-- DIALOG -->
      <CMSDialog
        v-model:open="isModalOpen"
        title="Service Fee"
        :mode="modalMode"
        :loading="isSaving"
        @save="handleSave"
      >
        <ServiceFeeForm v-model="form" />
      </CMSDialog>

    </div>
  </Shell>
</template>
