<script setup lang="ts">
// ============================================================
// IMPORTS
// ============================================================
import { ref, onMounted, h } from 'vue'
import { useApi } from '@/utils/api'
import { useToast } from '@/composables/useToast'
import { Plus } from 'lucide-vue-next'
import GlobalTable from '@/components/ui/data-table/GlobalTable.vue'
import Shell from '@/components/layout/Shell.vue'
import CMSDialog from '@/components/cms/CMSDialog.vue'
import ZoneForm from '@/components/form/ZoneForm.vue'
import type { ZoneFormData } from '@/components/form/ZoneForm.vue'
import { confirmAction } from '@/utils/alert'
import StatusBadge from '@/components/ui/badge/StatusBadge.vue'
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
const zones       = ref<any[]>([])

const emptyForm = (): ZoneFormData => ({
  id:          undefined,
  zone_name:   '',
  province_id: null,
  district_id: null,
  commune_ids: [],
  status:      1,
})

const form = ref<ZoneFormData>(emptyForm())

// ============================================================
// TABLE COLUMNS
// ============================================================
const columns = [
  {
    accessorKey: 'zone_name',
    header: 'Zone Name',
    cell: ({ row }: any) =>
      h('div', { class: 'font-medium text-slate-900' }, row.getValue('zone_name') || '—'),
  },
  {
    accessorKey: 'province',
    header: 'Province',
    cell: ({ row }: any) =>
      h('div', { class: 'text-sm text-slate-700' }, row.original.province?.name || '—'),
  },
  {
    accessorKey: 'district',
    header: 'District',
    cell: ({ row }: any) =>
      h('div', { class: 'text-sm text-slate-700' }, row.original.district?.name || '—'),
  },
  {
    accessorKey: 'zone_communes',
    header: 'Communes',
    cell: ({ row }: any) => {
      const count = row.original.communes?.length ?? 0
      return h('div', {
        class: 'px-2 py-0.5 rounded text-[10px] font-bold border w-fit bg-teal-50 text-teal-700 border-teal-100'
      }, `${count} commune${count !== 1 ? 's' : ''}`)
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }: any) => h(StatusBadge, { status: row.getValue('status') }),
  },
  {
    accessorKey: 'created_at',
    header: 'Created',
    cell: ({ row }: any) => {
      const d = row.getValue('created_at')
      return h('div', { class: 'text-xs text-slate-400' },
        d ? new Date(d).toLocaleDateString() : '—'
      )
    },
  },
]

// ============================================================
// FETCH
// ============================================================
const fetchZones = async () => {
  isLoading.value = true
  try {
    const res = await api.get('/api/v1/operation/zones') as any
    if (res.success) zones.value = res.data
  } catch (err: any) {
    toastError('Failed to fetch zones', err.message)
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
  isLoading.value  = true

  try {
    const res = await api.get(`/api/v1/operation/zones/${row.id}`) as any
    if (res.success) {
      const d = res.data
      form.value = {
        id:          d.id,
        zone_name:   d.zone_name   || '',
        province_id: d.province_id ?? null,
        district_id: d.district_id ?? null,
        // flatten zone_communes → commune id array
        commune_ids: (d.zone_communes ?? []).map((zc: any) => Number(zc.commune_id)),
      }
    }
  } catch (err: any) {
    toastError('Failed to load zone', err.message)
  } finally {
    isLoading.value = false
  }

  isModalOpen.value = true
}

// ============================================================
// SAVE
// ============================================================
const handleSave = async () => {
  if (!form.value.zone_name.trim()) {
    toastError('Validation', 'Zone name is required')
    return
  }
  if (!form.value.province_id || !form.value.district_id) {
    toastError('Validation', 'Please select a province and district')
    return
  }
  if (form.value.commune_ids.length === 0) {
    toastError('Validation', 'Please select at least one commune')
    return
  }

  isSaving.value = true
  try {
    const payload = {
      zone_name:   form.value.zone_name,
      province_id: form.value.province_id,
      district_id: form.value.district_id,
      commune_ids: form.value.commune_ids,
    }

    if (modalMode.value === 'create') {
      await api.post('/api/v1/operation/zones', payload)
      success('Created', 'New zone added successfully')
    } else {
      await api.put(`/api/v1/operation/zones/${selectedId.value}`, payload)
      success('Updated', 'Zone saved successfully')
    }

    isModalOpen.value = false
    fetchZones()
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
    description: 'Are you sure you want to delete this zone?',
    confirmText: 'Delete',
    variant:     'destructive',
  })
  if (!confirmed) return

  try {
    await api.delete(`/api/v1/operation/zones/${row.id}`)
    success('Deleted', 'Zone removed successfully')
    fetchZones()
  } catch (err: any) {
    toastError('Delete Failed', err.message)
  }
}

// ============================================================
// LIFECYCLE
// ============================================================
onMounted(fetchZones)
</script>

<template>
  <Shell>
    <div class="space-y-6">

      <!-- HEADER -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900">Driver Zones</h1>
          <p class="text-sm text-slate-500 mt-1">Manage delivery zones by province, district and communes.</p>
        </div>
        <Button
          class="bg-primary hover:bg-primary/90 rounded-xl px-6 h-10 transition-all font-bold tracking-tight text-sm shadow-sm border-none shadow-primary/20"
          @click="handleCreate"
        >
          <Plus class="w-4 h-4 mr-2" />
          Add New Zone
        </Button>
      </div>

      <!-- TABLE -->
      <GlobalTable
        :data="zones"
        :columns="columns"
        :loading="isLoading"
        :on-edit="(row) => handleEdit(row)"
        :on-delete="handleDelete"
      />

      <!-- DIALOG — same pattern as your original -->
      <CMSDialog
        v-model:open="isModalOpen"
        title="Driver Zone"
        :mode="modalMode"
        :loading="isSaving"
        @save="handleSave"
      >
        <ZoneForm v-model="form" />
      </CMSDialog>

    </div>
  </Shell>
</template>