<script setup lang="ts">
import { ref, onMounted, h } from 'vue'
import { useApi } from '@/utils/api'
import { useToast } from '@/composables/useToast'
import { Plus, MapPin } from 'lucide-vue-next'
import GlobalTable from '@/components/ui/data-table/GlobalTable.vue'
import Shell from '@/components/layout/Shell.vue'
import CMSDialog from '@/components/cms/CMSDialog.vue'
import DriverForm from '@/components/form/DriverForm.vue'
import StatusBadge from '@/components/ui/badge/StatusBadge.vue'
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

const drivers = ref<any[]>([])

const emptyForm = () => ({
  id:           undefined as string | undefined,
  fullname:     '',
  phone:        '',
  email:        '',
  password:     '',
  vehicle_info: '',
  status:       1,
  zone_ids:     [] as string[],
})

const form = ref(emptyForm())

// ============================================================
// TABLE COLUMNS
// ============================================================
const columns = [
  {
    accessorKey: 'fullname',
    header: 'Full Name',
    cell: ({ row }: any) =>
      h('div', { class: 'font-medium text-slate-900' },
        row.getValue('fullname') || '—'
      ),
  },
  {
    accessorKey: 'phone',
    header: 'Phone',
    cell: ({ row }: any) =>
      h('span', { class: 'text-sm text-slate-700' },
        row.getValue('phone') || '—'
      ),
  },
  {
    accessorKey: 'email',
    header: 'Email',
    cell: ({ row }: any) =>
      h('span', { class: 'text-sm text-slate-700' },
        row.getValue('email') || '—'
      ),
  },
  {
    accessorKey: 'vehicle_info',
    header: 'Vehicle',
    cell: ({ row }: any) =>
      h('span', { class: 'text-sm text-slate-500' },
        row.getValue('vehicle_info') || '—'
      ),
  },
  {
    accessorKey: 'zones',
    header: 'Zones',
    cell: ({ row }: any) => {
      const zones: any[] = row.getValue('zones') ?? []
      if (!zones.length) return h('span', { class: 'text-xs text-slate-400 italic' }, 'No zones')
      return h('div', { class: 'flex flex-wrap gap-1' },
        zones.map((z: any) =>
          h('span', {
            key: z.id,
            class: 'inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 border border-blue-100 text-blue-700 text-[11px] font-medium'
          }, [
            h(MapPin, { class: 'w-2.5 h-2.5' }),
            z.zone_name,
          ])
        )
      )
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }: any) =>
      h(StatusBadge, { status: row.getValue('status') }),
  },
]

// ============================================================
// FETCH
// ============================================================
const fetchDrivers = async () => {
  isLoading.value = true
  try {
    const res = await api.get('/api/v1/users/drivers') as any
    if (res.success) drivers.value = res.data
  } catch (err: any) {
    toastError('Failed to fetch drivers', err.message)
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
const handleEdit = async (row: any) => {
  modalMode.value  = 'edit'
  selectedId.value = row.id

  try {
    const res = await api.get(`/api/v1/users/drivers/${row.id}`) as any
    if (res.success) {
      const d = res.data
      form.value = {
        id:           d.id,
        fullname:     d.fullname     || '',
        phone:        d.phone        || '',
        email:        d.email        || '',
        password:     '',                    // never pre-fill password
        vehicle_info: d.vehicle_info || '',
        status:       Number(d.status),
        zone_ids:     (d.zones ?? []).map((z: any) => z.id),
      }
    }
    isModalOpen.value = true
  } catch (err: any) {
    toastError('Failed to fetch driver', err.message)
  }
}

// ============================================================
// SAVE
// ============================================================
const handleSave = async () => {
  isSaving.value = true
  try {
    const payload: any = { ...form.value }

    // Never send empty password on edit
    if (modalMode.value === 'edit' && !payload.password) {
      delete payload.password
    }

    if (modalMode.value === 'create') {
      await api.post('/api/v1/users/drivers', payload)
      success('Created', 'Driver added successfully')
    } else {
      await api.put(`/api/v1/users/drivers/${selectedId.value}`, payload)
      success('Updated', 'Driver updated successfully')
    }

    isModalOpen.value = false
    fetchDrivers()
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
    description: 'Are you sure you want to delete this driver?',
    confirmText: 'Delete',
    variant:     'destructive',
  })
  if (!confirmed) return

  try {
    await api.delete(`/api/v1/users/drivers/${row.id}`)
    success('Deleted', 'Driver removed successfully')
    fetchDrivers()
  } catch (err: any) {
    toastError('Delete Failed', err.message)
  }
}

// ============================================================
// LIFECYCLE
// ============================================================
onMounted(fetchDrivers)
</script>

<template>
  <Shell>
    <div class="space-y-6">

      <!-- HEADER -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900">Drivers</h1>
          <p class="text-sm text-slate-500 mt-1">
            Manage driver accounts, vehicles, and zone assignments.
          </p>
        </div>
        <Button
          class="bg-primary hover:bg-primary/90 rounded-xl px-6 h-10 font-bold text-sm shadow-sm shadow-primary/20"
          @click="handleCreate"
        >
          <Plus class="w-4 h-4 mr-2" />
          Add Driver
        </Button>
      </div>

      <!-- TABLE -->
      <GlobalTable
        :data="drivers"
        :columns="columns"
        :loading="isLoading"
        :on-edit="handleEdit"
        :on-delete="handleDelete"
      />

      <!-- DIALOG -->
      <CMSDialog
        v-model:open="isModalOpen"
        title="Driver"
        :mode="modalMode"
        :loading="isSaving"
        @save="handleSave"
      >
        <DriverForm v-model="form" />
      </CMSDialog>

    </div>
  </Shell>
</template>