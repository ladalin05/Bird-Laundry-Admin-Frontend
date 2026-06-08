<script setup lang="ts">
import { ref, onMounted, h } from 'vue'
import { useApi } from '@/utils/api'
import { useToast } from '@/composables/useToast'
import { Plus } from 'lucide-vue-next'
import GlobalTable from '@/components/ui/data-table/GlobalTable.vue'
import Shell from '@/components/layout/Shell.vue'
import CMSDialog from '@/components/cms/CMSDialog.vue'
import TimeSlotForm from '@/components/form/TimeSlotForm.vue'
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

const timeSlots = ref<any[]>([])

const emptyForm = () => ({
  id:         undefined as string | undefined,
  start_time: '',
  end_time:   '',
  label:      '',
  status:  1,
})

const form = ref(emptyForm())

// ============================================================
// HELPERS
// ============================================================
// ============================================================
// TABLE COLUMNS
// ============================================================
const columns = [
  {
    accessorKey: 'label',
    header: 'Label',
    cell: ({ row }: any) =>
      h('div', { class: 'font-medium text-slate-900' },
        row.getValue('label') || '—'
      ),
  },
  {
    accessorKey: 'start_time',
    header: 'Start Time',
    cell: ({ row }: any) =>
      h('span', {
        class: 'px-2 py-0.5 rounded text-xs font-mono bg-slate-100 text-slate-600'
      },"" + row.getValue('start_time')),
  },
  {
    accessorKey: 'end_time',
    header: 'End Time',
    cell: ({ row }: any) =>
      h('span', {
        class: 'px-2 py-0.5 rounded text-xs font-mono bg-slate-100 text-slate-600'
      },"" + row.getValue('end_time')),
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
const fetchTimeSlots = async () => {
  isLoading.value = true
  try {
    const res = await api.get('/api/v1/operation/time-slots') as any
    console.log(res.data)
    if (res.success) timeSlots.value = res.data
  } catch (err: any) {
    toastError('Failed to fetch time slots', err.message)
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
    const res = await api.get(`/api/v1/operation/time-slots/${row.id}`) as any
    if (res.success) {
      const s = res.data
      form.value = {
        id:         s.id,
        start_time: formatTime(s.start_time),
        end_time:   formatTime(s.end_time),
        label:      s.label      || '',
        status:  Number(s.status),
      }
    }
    isModalOpen.value = true
  } catch (err: any) {
    toastError('Failed to fetch time slot', err.message)
  }
}

// ============================================================
// SAVE
// ============================================================
const handleSave = async () => {
  isSaving.value = true
  try {
    if (modalMode.value === 'create') {
      await api.post('/api/v1/operation/time-slots', form.value)
      success('Created', 'Time slot added successfully')
      isModalOpen.value = false
    } else {
      await api.put(`/api/v1/operation/time-slots/${selectedId.value}`, form.value)
      success('Updated', 'Time slot updated successfully')
      isModalOpen.value = false
    }
    fetchTimeSlots()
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
    description: 'Are you sure you want to delete this time slot?',
    confirmText: 'Delete',
    variant: 'destructive',
  })
  if (!confirmed) return

  try {
    await api.delete(`/api/v1/operation/time-slots/${row.id}`)
    success('Deleted', 'Time slot removed successfully')
    fetchTimeSlots()
  } catch (err: any) {
    toastError('Delete Failed', err.message)
  }
}

// ============================================================
// LIFECYCLE
// ============================================================
onMounted(fetchTimeSlots)

</script>

<template>
  <Shell>
    <div class="space-y-6">

      <!-- HEADER -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900">Time Slots</h1>
          <p class="text-sm text-slate-500 mt-1">
            Manage available time slots for scheduling.
          </p>
        </div>
        <Button
          class="bg-primary hover:bg-primary/90 rounded-xl px-6 h-10 font-bold text-sm shadow-sm shadow-primary/20"
          @click="handleCreate"
        >
          <Plus class="w-4 h-4 mr-2" />
          Add Slot
        </Button>
      </div>

      <!-- TABLE -->
      <GlobalTable
        :data="timeSlots"
        :columns="columns"
        :loading="isLoading"
        :on-edit="handleEdit"
        :on-delete="handleDelete"
      />

      <!-- DIALOG -->
      <CMSDialog
        v-model:open="isModalOpen"
        title="Time Slot"
        :mode="modalMode"
        :loading="isSaving"
        @save="handleSave"
      >
        <TimeSlotForm v-model="form" />
      </CMSDialog>

    </div>
  </Shell>
</template>