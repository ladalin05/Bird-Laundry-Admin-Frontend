<script setup lang="ts">
import { ref, onMounted, h } from 'vue'
import { useApi } from '@/utils/api'
import { useToast } from '@/composables/useToast'
import GlobalTable from '@/components/ui/data-table/GlobalTable.vue'
import Shell from '@/components/layout/Shell.vue'
import StatusBadge from '@/components/ui/badge/StatusBadge.vue'

definePageMeta({
  layout: 'default'
})

// ============================================================
// COMPOSABLES
// ============================================================
const api = useApi()
const { error: toastError } = useToast()

// ============================================================
// STATE
// ============================================================
const isLoading  = ref(true)
const customers  = ref<any[]>([])

// ============================================================
// TABLE COLUMNS
// ============================================================
const columns = [
  {
    accessorKey: 'fullname',
    header: 'Customer',
    cell: ({ row }: { row: any }) => {
      const { fullname, phone } = row.original
      return h('div', {}, [
        h('div', { class: 'font-medium text-sm' }, fullname || '—'),
        phone
          ? h('div', { class: 'text-xs text-muted-foreground' }, phone)
          : null,
      ])
    },
  },

  {
    accessorKey: 'loyalty_card_number',
    header: 'Card No.',
    cell: ({ row }: { row: any }) => {
      return h(
        'span',
        { class: 'text-sm font-medium' },
        row.original.loyalty_card_number || '—'
      )
    },
  },

  {
    accessorKey: 'total_points',
    header: 'Points',
    cell: ({ row }: { row: any }) => {
      return h(
        'span',
        { class: 'text-sm font-semibold' },
        row.original.total_points ?? 0
      )
    },
  },

  {
    accessorKey: 'address',
    header: 'Address',
    cell: ({ row }: { row: any }) => {
      const address = row.original.address

      return h(
        'span',
        { class: 'text-sm text-muted-foreground' },
        address || '—'
      )
    },
  },

  {
    accessorKey: 'total_orders',
    header: 'Total Orders',
    cell: ({ row }: { row: any }) => {
      const totalOrders = row.original.total_orders || 0

      return h(
        'span',
        { class: 'text-sm font-medium' },
        totalOrders
      )
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }: any) => h(StatusBadge, { status: row.getValue('is_active') }),
  },
  {
    accessorKey: 'created_at',
    header: 'Created At',
    cell: ({ row }: { row: any }) => {
      const date = row.original.created_at

      const formatted = date
        ? new Date(date).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })
        : '—'

      return h(
        'span',
        { class: 'text-xs text-muted-foreground' },
        formatted
      )
    },
  },
]

// ============================================================
// DATA FETCHING
// ============================================================
async function fetchCustomers() {
  isLoading.value = true
  try {
    const res = await api.get('/api/v1/users/customers')
    console.log(res)
    customers.value = res.data ?? []
  } catch {
    toastError('Failed to load customers.')
  } finally {
    isLoading.value = false
  }
}

// ============================================================
// LIFECYCLE
// ============================================================
onMounted(fetchCustomers)
</script>

<template>
  <Shell>
    <div class="space-y-6">

      <!-- HEADER -->
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-900">Customers</h1>
        <p class="text-sm text-slate-500 mt-1">View and manage all registered customers.</p>
      </div>

      <!-- TABLE -->
      <GlobalTable
        :data="customers"
        :columns="columns"
        :loading="isLoading"
      />

    </div>
  </Shell>
</template>