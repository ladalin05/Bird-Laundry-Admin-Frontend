<script setup lang="ts">
import { ref, onMounted, h, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useApi } from '@/utils/api'
import { useToast } from '@/composables/useToast'
import GlobalTable from '@/components/ui/data-table/GlobalTable.vue'
import Shell from '@/components/layout/Shell.vue'
import { useAuthStore } from '@/stores/auth'
import AssignDriverModal from '@/components/form/AssignDriverModal.vue'
import CollectionRequestDetailModal from '@/components/form/CollectionRequestDetailModal.vue'

definePageMeta({
  layout: 'default'
})

// ============================================================
// COMPOSABLES
// ============================================================
const api    = useApi()
const router = useRouter()
const { success, error: toastError } = useToast()

// ============================================================
// STATE
// ============================================================
const isLoading           = ref(true)
const confirmingId        = ref<string | null>(null)
const collection_requests = ref<any[]>([])

const isAssignOpen   = ref(false)
const selectedAssign = ref<Record<string, any> | null>(null)
const isAssigning    = ref(false)
const assigningId    = ref<string | null>(null)
const isDetailOpen   = ref(false)
const selectedDetail = ref<string | null>(null)

const authStore = useAuthStore()
const user = computed(() => ({ id: authStore.user?.id }))

// ============================================================
// TABLE COLUMNS
// ============================================================
const columns = [
  {
    accessorKey: 'customer_name',
    header: 'Customer',
    cell: ({ row }: { row: any }) => {
      const { customer_name: name, customer_phone: phone } = row.original
      return h('div', {}, [
        h('div', { class: 'font-medium text-sm' }, name || '—'),
        phone ? h('div', { class: 'text-xs text-muted-foreground' }, phone) : null,
      ])
    },
  },
  {
    accessorKey: 'service_name',
    header: 'Service',
    cell: ({ row }: { row: any }) => {
      const { service_name: name, service_price: price, service_express: express } = row.original
      return h('div', { class: 'flex flex-col gap-0.5' }, [
        h('div', { class: 'flex items-center gap-1.5' }, [
          h('span', { class: 'text-sm font-medium' }, name || '—'),
          express
            ? h('span', { class: 'px-1.5 py-0.5 rounded text-[8px] font-black border tracking-tighter bg-amber-50 text-amber-600 border-amber-100' }, 'EXPRESS')
            : null,
        ]),
        h('div', { class: 'text-xs text-muted-foreground' }, price ? `$${price}/kg` : '—'),
      ])
    },
  },
  {
    accessorKey: 'address_details',
    header: 'Address',
    cell: ({ row }: { row: any }) => {
      const { address_details: addr, address_type: type } = row.original
      return h('div', { class: 'flex items-start gap-1.5 max-w-[200px]' }, [
        type === 'map' ? h('span', { class: 'mt-0.5 text-blue-400 shrink-0 text-xs' }, '📍') : null,
        h('span', { class: 'text-xs text-muted-foreground truncate' }, addr || '—'),
      ])
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }: { row: any }) => {
      const status = row.getValue('status') as string
      const map: Record<string, { label: string; class: string }> = {
        PENDING:   { label: 'Pending',   class: 'bg-yellow-50 text-yellow-600 border-yellow-200' },
        CONFIRMED: { label: 'Confirmed', class: 'bg-green-50 text-green-600 border-green-200' },
        CANCELLED: { label: 'Cancelled', class: 'bg-red-50 text-red-600 border-red-200' },
        ASSIGNED:  { label: 'Assigned',  class: 'bg-blue-50 text-blue-600 border-blue-200' },
      }
      const config = map[status] ?? { label: status || 'Unknown', class: 'bg-muted text-muted-foreground border-border' }
      return h('span', { class: `inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border ${config.class}` }, config.label)
    },
  },
  {
    accessorKey: 'driver_name',
    header: 'Driver',
    cell: ({ row }: { row: any }) => {
      const { driver_name } = row.original
      if (driver_name) {
        return h('span', { class: 'text-sm font-medium' }, driver_name)
      }
      return h('span', { class: 'text-xs text-muted-foreground' }, '—')
    },
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }: { row: any }) => {
      const { status, id, driver_id } = row.original
      const isPending    = status === 'PENDING'
      const isConfirmed  = status === 'CONFIRMED'
      const isAssigned   = driver_id !== null
      const isConfirming = confirmingId.value === id
      const isAsgn       = assigningId.value === id

      // Always-present View Detail button
      const viewBtn = h(
        'button',
        {
          class: 'inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md text-nowrap border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-colors font-medium',
          onClick: () => handleViewDetail(id),
        },
        [
          h('svg', { class: 'w-3.5 h-3.5', fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor', 'stroke-width': '2' },
            h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z' })
          ),
          'View Detail',
        ]
      )

      if (isPending) {
        return h('div', { class: 'flex items-center justify-between gap-2' }, [
          h('button', {
            class: 'px-3 py-1 text-sm rounded bg-primary text-white hover:bg-primary/90 transition-colors disabled:opacity-60',
            disabled: isConfirming,
            onClick: () => handleConfirm(row.original),
          }, isConfirming ? 'Confirming...' : 'Confirm'),
          viewBtn,
        ])
      }

      if (isConfirmed && !isAssigned) {
        return h('div', { class: 'flex items-center justify-between gap-2' }, [
          h('button', {
            class: 'px-3 py-1 text-sm rounded bg-blue-600 whitespace-nowrap text-white hover:bg-blue-700 transition-colors disabled:opacity-60',
            disabled: isAsgn,
            onClick: () => handleAssignOpen(row.original),
          }, [h('span', {}, isAsgn ? 'Assigning...' : '🚗 Assign driver')]),
          viewBtn,
        ])
      }

      if (isAssigned) {
        return h('div', { class: 'flex flex-col gap-1' }, [
          h('div', { class: 'flex items-center justify-between gap-2' }, [
            h('button', {
              class: 'inline-flex items-center gap-1.5 px-3 py-1 text-sm rounded bg-blue-600 whitespace-nowrap text-white hover:bg-blue-700 transition-colors disabled:opacity-60',
              onClick: () => handleAssignOpen(row.original),
            }, 'Reassign driver'),
            viewBtn,
          ]),
        ])
      }

      return h('div', { class: 'flex items-center gap-2' }, [viewBtn])
    },
  },
]


function handleViewDetail(id: string) {
  selectedDetail.value = id
  isDetailOpen.value   = true
}

// ============================================================
// DATA FETCHING
// ============================================================
async function fetchCollectionRequests() {
  isLoading.value = true
  try {
    const res = await api.get('/api/v1/operation/request-collection')
    collection_requests.value = res.data ?? []
  } catch {
    toastError('Failed to load collection requests.')
  } finally {
    isLoading.value = false
  }
}

// ============================================================
// HANDLERS — Confirm
// ============================================================
async function handleConfirm(row: any) {
  confirmingId.value = row.id
  try {
    await api.post('/api/v1/operation/confirm-request', {
      collection_request_id: row.id,
      customer_id:           row.customer_id,
      service_id:            row.service_id,
      operator_id:           user.value.id,
    })
    success('Request confirmed successfully.')
    await fetchCollectionRequests()
  } catch {
    toastError('Failed to confirm request.')
  } finally {
    confirmingId.value = null
  }
}

// ============================================================
// HANDLERS — Assign Driver
// ============================================================
function handleAssignOpen(row: any) {
  selectedAssign.value = row
  isAssignOpen.value   = true
}

async function handleAssignSubmit(driverId: string) {
  if (!selectedAssign.value) return
  isAssigning.value = true
  assigningId.value = selectedAssign.value.id
  try {
    await api.post('/api/v1/operation/assign-driver', {
      collection_request_id: selectedAssign.value.id,
      driver_id:             driverId,
    })
    success('Driver assigned successfully.')
    isAssignOpen.value   = false
    selectedAssign.value = null
    await fetchCollectionRequests()
  } catch {
    toastError('Failed to assign driver.')
  } finally {
    isAssigning.value = false
    assigningId.value = null
  }
}

// ============================================================
// LIFECYCLE
// ============================================================
onMounted(fetchCollectionRequests)
</script>

<template>
  <Shell>
    <div class="space-y-6">

      <!-- HEADER -->
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-900">Collection Requests</h1>
        <p class="text-sm text-slate-500 mt-1">Review and confirm laundry collection requests submitted by customers.</p>
      </div>

      <!-- TABLE -->
      <GlobalTable
        :data="collection_requests"
        :columns="columns"
        :loading="isLoading"
      />

      <!-- ASSIGN DRIVER MODAL -->
      <AssignDriverModal
        v-model:open="isAssignOpen"
        :request="selectedAssign"
        :is-loading="isAssigning"
        @submit="handleAssignSubmit"
      />

      <CollectionRequestDetailModal
        v-model:open="isDetailOpen"
        :request-id="selectedDetail"
      />
    </div>
  </Shell>
</template>