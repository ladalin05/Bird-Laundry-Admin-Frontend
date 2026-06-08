<script setup lang="ts">
import { ref, onMounted, h } from 'vue'
import { useApi } from '@/utils/api'
import { useToast } from '@/composables/useToast'
import GlobalTable from '@/components/ui/data-table/GlobalTable.vue'
import Shell from '@/components/layout/Shell.vue'
import { formatUSD } from '@/utils/currencyUtils'

definePageMeta({
  layout: 'default'
})

// ============================================================
// COMPOSABLES
// ============================================================
const api = useApi()
const { error: toastError, success: toastSuccess } = useToast()

// ============================================================
// STATE
// ============================================================
const isLoading  = ref(true)
const orders     = ref<any[]>([])
const confirming = ref<Set<string>>(new Set())

// ============================================================
// ACTION MAP  (status slug → button config)
// ============================================================
const ACTION_MAP: Record<string, {
  label:        string
  loadingLabel: string
  endpoint:     string
  btnClass:     string
}> = {
  'operation': {
    label:        'Wash Complete',
    loadingLabel: 'Processing…',
    endpoint:     'wash-complete',
    btnClass:     'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100',
  },
  'packaging': {
    label:        'Packed & Ready',
    loadingLabel: 'Processing…',
    endpoint:     'packed-ready',
    btnClass:     'bg-green-50 text-green-700 border-green-200 hover:bg-green-100',
  },
}

// ============================================================
// STATUS DISPLAY MAP
// ============================================================
const STATUS_MAP: Record<string, { label: string; class: string }> = {
  'picking-up': { label: 'Picking Up',  class: 'bg-sky-50 text-sky-600 border-sky-200'         },
  'picked-up':  { label: 'Picked Up',   class: 'bg-blue-50 text-blue-600 border-blue-200'       },
  'operation':  { label: 'Washing',     class: 'bg-purple-50 text-purple-600 border-purple-200' },
  'packaging':  { label: 'Packaging',   class: 'bg-amber-50 text-amber-600 border-amber-200'    },
  'packaged':   { label: 'Packaged',    class: 'bg-amber-50 text-amber-600 border-amber-200'    },
  'delivering': { label: 'Delivering',  class: 'bg-indigo-50 text-indigo-600 border-indigo-200' },
  'delivered':  { label: 'Delivered',   class: 'bg-green-50 text-green-600 border-green-200'    },
}

// ============================================================
// CONFIRM ACTION
// ============================================================
async function confirmAction(orderId: string, endpoint: string) {
  confirming.value = new Set([...confirming.value, orderId])
  try {
    await api.post(`/api/v1/operation/${endpoint}`, {order_id:orderId})
    toastSuccess('Order status updated.')
    await fetchOrders()
  } catch {
    toastError('Failed to update order status.')
  } finally {
    const next = new Set(confirming.value)
    next.delete(orderId)
    confirming.value = next
  }
}

// ============================================================
// HELPERS
// ============================================================
function makeCheckIcon() {
  return h('svg', {
    xmlns: 'http://www.w3.org/2000/svg',
    class: 'w-3.5 h-3.5',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '2.5',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    innerHTML: '<polyline points="20 6 9 17 4 12"/>',
  })
}

function makeSpinner() {
  return h('span', {
    class: 'animate-spin inline-block w-3 h-3 border border-current border-t-transparent rounded-full',
  })
}

// ============================================================
// TABLE COLUMNS
// ============================================================
const columns = [
  {
    accessorKey: 'tracking_number',
    header: 'Tracking',
    cell: ({ row }: { row: any }) =>
      h('h2', { class: 'font-bold tracking-wide text-foreground' }, row.original.tracking_number || '—'),
  },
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
        h('div', { class: 'text-xs text-muted-foreground' }, price ? `${formatUSD(price)}/kg` : '—'),
      ])
    },
  },
  {
    accessorKey: 'weight_kg',
    header: 'Weight',
    cell: ({ row }: { row: any }) => {
      const w = row.original.weight_kg
      return h('span', { class: 'text-sm' }, w ? `${w} kg` : '—')
    },
  },
  {
    accessorKey: 'total_amount',
    header: 'Total',
    cell: ({ row }: { row: any }) => {
      const total = Number(row.original.total_amount ?? 0)
      return h('div', { class: 'flex flex-col gap-0.5' }, [
        h('span', { class: 'text-sm font-semibold' }, `${formatUSD(total)}`),
        h('span', { class: 'text-xs text-muted-foreground' }, `Delivery: ${formatUSD(row.original.delivery_fee ?? 0) }`),
      ])
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }: { row: any }) => {
      const status = row.getValue('status') as string
      const config = STATUS_MAP[status] ?? {
        label: status || 'Unknown',
        class: 'bg-muted text-muted-foreground border-border',
      }
      return h('span', {
        class: `inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border ${config.class}`,
      }, config.label)
    },
  },
  {
    accessorKey: 'payment_status',
    header: 'Payment',
    cell: ({ row }: { row: any }) => {
      const status = row.getValue('payment_status') as string
      const map: Record<string, { label: string; class: string }> = {
        UNPAID: { label: 'Unpaid', class: 'bg-red-50 text-red-600 border-red-200' },
        PAID:   { label: 'Paid',   class: 'bg-green-50 text-green-600 border-green-200' },
      }
      const config = map[status] ?? { label: status || 'Unknown', class: 'bg-muted text-muted-foreground border-border' }
      return h('span', {
        class: `inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border ${config.class}`,
      }, config.label)
    },
  },
  {
    id: 'actions',
    header: 'Action',
    cell: ({ row }: { row: any }) => {
      const orderId      = row.original.id
      const status       = row.original.status as string
      const action       = ACTION_MAP[status]
      const isConfirming = confirming.value.has(orderId)

      if (!action) {
        return h('span', { class: 'text-xs text-muted-foreground' }, '—')
      }

      return h(
        'button',
        {
          disabled: isConfirming,
          onClick: () => confirmAction(orderId, action.endpoint),
          class: [
            'inline-flex items-center whitespace-nowrap gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border transition-all',
            isConfirming
              ? 'opacity-50 cursor-not-allowed bg-muted text-muted-foreground border-border'
              : action.btnClass + ' cursor-pointer',
          ],
        },
        [
          isConfirming ? makeSpinner() : makeCheckIcon(),
          isConfirming ? action.loadingLabel : action.label,
        ]
      )
    },
  },
]

// ============================================================
// DATA FETCHING
// ============================================================
async function fetchOrders() {
  isLoading.value = true
  try {
    const res = await api.get('/api/v1/operation/orders')
    orders.value = res.data ?? []
  } catch {
    toastError('Failed to load orders.')
  } finally {
    isLoading.value = false
  }
}

// ============================================================
// LIFECYCLE
// ============================================================
onMounted(fetchOrders)
</script>

<template>
  <Shell>
    <div class="space-y-6">

      <!-- HEADER -->
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-900">Orders</h1>
        <p class="text-sm text-slate-500 mt-1">View all confirmed laundry orders.</p>
      </div>

      <!-- TABLE -->
      <GlobalTable
        :data="orders"
        :columns="columns"
        :loading="isLoading"
      />

    </div>
  </Shell>
</template>