<script setup lang="ts">
import { ref, onMounted, h } from 'vue'
import { useApi } from '@/utils/api'
import { useToast } from '@/composables/useToast'
import Shell from '@/components/layout/Shell.vue'
import CMSDialog from '@/components/cms/CMSDialog.vue'
import DeliveryFeeForm from '@/components/form/DeliveryFeeForm.vue'
import GlobalTable from '@/components/ui/data-table/GlobalTable.vue'
import StatusBadge from '@/components/ui/badge/StatusBadge.vue'

definePageMeta({
  layout: 'default'
})

const api = useApi()
const { success, error: toastError } = useToast()

const isLoading   = ref(true)
const isSaving    = ref(false)
const isModalOpen = ref(false)
const selectedId  = ref<string | null>(null)
const configs     = ref<any[]>([])

const emptyForm = () => ({
  base_fee:   '',
  fee_per_kg: '',
  is_active:  1,
})

const form = ref(emptyForm())

/* ---------------- FETCH  →  GET /delivery-fee-configs ---------------- */
const fetchConfigs = async () => {
  isLoading.value = true
  try {
    const res = await api.get('/api/v1/operation/delivery-fee-configs') as any
    if (res.success) configs.value = Array.isArray(res.data) ? res.data : [res.data]
  } catch (err: any) {
    toastError('Failed to load fee configs', err.message)
  } finally {
    isLoading.value = false
  }
}

/* ---------------- EDIT  →  GET /delivery-fee-configs/:id ---------------- */
const handleEdit = async (row: any) => {
  selectedId.value = row.id
  try {
    isLoading.value = true
    const res = await api.get(`/api/v1/operation/delivery-fee-configs/${row.id}`) as any
    if (res.success) {
      form.value = {
        base_fee:   res.data.base_fee   ?? '',
        fee_per_kg: res.data.fee_per_kg ?? '',
        is_active:  Number(res.data.is_active),
      }
      isModalOpen.value = true
    }
  } catch (err: any) {
    toastError('Load Failed', err.message)
  } finally {
    isLoading.value = false
  }
}

/* ---------------- ACTIVATE  →  PUT /delivery-fee-configs/activate/:id ---------------- */
const handleActivate = async (row: any) => {
  try {
    await api.put(`/api/v1/operation/delivery-fee-configs/activate/${row.id}`)
    success('Activated', 'Delivery fee config is now live')
    fetchConfigs()
  } catch (err: any) {
    toastError('Activation Failed', err.message)
  }
}

/* ---------------- SAVE  →  PUT /delivery-fee-configs/:id ---------------- */
const handleSave = async () => {
  isSaving.value = true
  try {
    await api.put(`/api/v1/operation/delivery-fee-configs/${selectedId.value}`, form.value)
    success('Updated', 'Delivery fee config saved successfully')
    isModalOpen.value = false
    fetchConfigs()
  } catch (err: any) {
    toastError('Save Failed', err.message)
  } finally {
    isSaving.value = false
  }
}

/* ---------------- TABLE COLUMNS ---------------- */
const columns = [
  {
    accessorKey: 'base_fee',
    header: 'Base Fee',
    cell: ({ row }: any) =>
      h('div', { class: 'font-medium text-slate-900' },
        row.getValue('base_fee')
          ? `${Number(row.getValue('base_fee')).toLocaleString()} ៛`
          : '—'
      ),
  },
  {
    accessorKey: 'fee_per_kg',
    header: 'Fee per kg',
    cell: ({ row }: any) =>
      h('span', { class: 'text-sm text-slate-700' },
        row.getValue('fee_per_kg')
          ? `${Number(row.getValue('fee_per_kg')).toLocaleString()} ៛`
          : '—'
      ),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }: any) =>
      h(StatusBadge, { status: row.original.is_active }),
  },
  {
    accessorKey: 'created_at',
    header: 'Created At',
    cell: ({ row }: any) =>
      new Date(row.getValue('created_at')).toLocaleDateString(),
  },
]

onMounted(fetchConfigs)
</script>

<template>
  <Shell>
    <div class="space-y-6">

      <!-- HEADER -->
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-900">
          Delivery Fee Config
        </h1>
        <p class="text-sm text-slate-500 mt-1">
          View and update the delivery fee configuration.
        </p>
      </div>

      <!-- TABLE -->
      <GlobalTable
        :columns="columns"
        :data="configs"
        :loading="isLoading"
        :on-edit="handleEdit"
        :on-activate="handleActivate"
      />

      <!-- DIALOG (edit only) -->
      <CMSDialog
        v-model:open="isModalOpen"
        title="Edit Delivery Fee Config"
        mode="edit"
        :loading="isSaving"
        @save="handleSave"
      >
        <DeliveryFeeForm v-model="form" />
      </CMSDialog>

    </div>
  </Shell>
</template>