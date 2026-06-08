<script setup lang="ts">
import { computed } from 'vue'
import { useApi } from '@/utils/api'
import { useI18n } from 'vue-i18n'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  DollarSign,
  FileText,
  Users,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-vue-next'

definePageMeta({ layout: 'default' })

const { t } = useI18n()
const api = useApi()
const { success, error: toastError } = useToast()

// ── KHR → USD conversion ───────────────────────────────────────────────────
const KHR_TO_USD = 4100 // 1 USD ≈ 4,100 KHR (adjust to your rate)
const khrToUsd = (khr: number) => khr / KHR_TO_USD

// ── Fetch dashboard data ───────────────────────────────────────────────────
const isLoading = ref(true)
const data = ref<any>(null)
const fetchError = ref<any>(null)

const fetchDashboardData = async () => {
  isLoading.value = true
  fetchError.value = null
  try {
    const res = await api.get('/api/v1/admins/dashboard') as any
    if (res.success) {
      data.value = res.data
    }
  } catch (err: any) {
    fetchError.value = err
    toastError('Failed to fetch dashboard data', err.message)
  } finally {
    isLoading.value = false
  }
}

onMounted(fetchDashboardData)

// ── Helpers ────────────────────────────────────────────────────────────────
// Formats a KHR value → converted to USD for display
const fmt = (khr: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(khrToUsd(khr))

const fmtCompact = (khr: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(khrToUsd(khr))

// ── Stats cards ────────────────────────────────────────────────────────────
const stats = computed(() => {
  if (!data.value) return []
  const { revenue, orders, customers, pending_payments } = data.value.stats

  return [
    {
      title: 'Total Revenue',
      value: fmtCompact(revenue.current),
      change: revenue.change !== null
        ? `${revenue.change > 0 ? '+' : ''}${revenue.change}% from last month`
        : 'No data last month',
      icon: DollarSign,
      trend: revenue.trend,
    },
    {
      title: 'Total Orders',
      value: orders.total.toLocaleString(),
      change: `+${orders.new_this_month} new this month`,
      icon: FileText,
      trend: orders.trend,
    },
    {
      title: 'Active Customers',
      value: customers.total.toLocaleString(),
      change: `+${customers.new_this_month} new this month`,
      icon: Users,
      trend: customers.trend,
    },
    {
      title: 'Pending Payments',
      value: fmtCompact(pending_payments.amount),
      change: `${pending_payments.count} orders unpaid`,
      icon: Clock,
      trend: pending_payments.trend,
    },
  ]
})

// ── Status helpers ─────────────────────────────────────────────────────────
const getStatusColor = (status: string | null) => {
  switch (status?.toUpperCase()) {
    case 'PAID':    return 'bg-green-500/10 text-green-500 border-green-500/20'
    case 'UNPAID':  return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
    case 'OVERDUE': return 'bg-red-500/10 text-red-500 border-red-500/20'
    default:        return 'bg-gray-500/10 text-gray-500 border-gray-500/20'
  }
}

const getStatusIcon = (status: string | null) => {
  switch (status?.toUpperCase()) {
    case 'PAID':    return CheckCircle
    case 'UNPAID':  return Clock
    case 'OVERDUE': return AlertCircle
    default:        return FileText
  }
}

const getTrendIcon = (trend: string) => {
  if (trend === 'up')   return TrendingUp
  if (trend === 'down') return TrendingDown
  return Minus
}

const getTrendClass = (trend: string) => {
  if (trend === 'up')   return 'text-green-600'
  if (trend === 'down') return 'text-red-600'
  return 'text-muted-foreground'
}
</script>

<template>
  <LayoutShell>
    <div class="space-y-6">
      <!-- Page Header -->
      <div>
        <h1 class="text-3xl font-bold tracking-tight">{{ t('welcome') }}</h1>
        <p class="text-lg text-muted-foreground mt-1">{{ t('title') }}</p>
      </div>

      <!-- Loading state -->
      <div v-if="isLoading" class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card v-for="i in 4" :key="i" class="animate-pulse">
          <CardHeader class="pb-2">
            <div class="h-4 w-24 bg-muted rounded" />
          </CardHeader>
          <CardContent>
            <div class="h-8 w-20 bg-muted rounded mb-2" />
            <div class="h-3 w-32 bg-muted rounded" />
          </CardContent>
        </Card>
      </div>

      <!-- Error state -->
      <div
        v-else-if="fetchError"
        class="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-destructive text-sm"
      >
        Failed to load dashboard data. Please refresh the page.
      </div>

      <!-- Data loaded -->
      <template v-else-if="data">
        <!-- Stats Grid -->
        <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card v-for="stat in stats" :key="stat.title">
            <CardHeader class="flex flex-row items-center justify-between pb-2">
              <CardTitle class="text-sm font-medium text-muted-foreground">
                {{ stat.title }}
              </CardTitle>
              <component :is="stat.icon" class="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div class="text-2xl font-bold">{{ stat.value }}</div>
              <p class="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                <component :is="getTrendIcon(stat.trend)" class="h-3 w-3" :class="getTrendClass(stat.trend)" />
                <span :class="getTrendClass(stat.trend)">{{ stat.change }}</span>
              </p>
            </CardContent>
          </Card>
        </div>

        <!-- Recent Orders -->
        <Card>
          <CardHeader>
            <div class="flex items-center justify-between">
              <div>
                <CardTitle>Recent Orders</CardTitle>
                <CardDescription>Your latest order activity</CardDescription>
              </div>
              <Button as-child>
                <NuxtLink to="/orders">View All</NuxtLink>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div class="space-y-3">
              <div
                v-for="order in data.recent_orders"
                :key="order.id"
                class="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <component :is="getStatusIcon(order.payment_status)" class="h-5 w-5" />
                  </div>
                  <div>
                    <p class="font-medium">{{ order.customer }}</p>
                    <p class="text-sm text-muted-foreground">
                      {{ order.tracking ?? order.id.slice(0, 8) }} · {{ order.date }}
                    </p>
                  </div>
                </div>
                <div class="flex items-center gap-3">
                  <!-- fmt() converts KHR → USD for display -->
                  <span class="font-semibold">{{ fmt(order.amount) }}</span>
                  <span
                    class="px-2 py-1 rounded-full text-xs font-medium border capitalize"
                    :class="getStatusColor(order.payment_status)"
                  >
                    {{ order.payment_status?.toLowerCase() ?? '—' }}
                  </span>
                </div>
              </div>

              <p v-if="data.recent_orders.length === 0" class="text-center text-sm text-muted-foreground py-4">
                No orders yet.
              </p>
            </div>
          </CardContent>
        </Card>

        <!-- Quick Actions + Performance -->
        <div class="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common tasks and shortcuts</CardDescription>
            </CardHeader>
            <CardContent class="space-y-2">
              <Button as-child variant="outline" class="w-full justify-start">
                <NuxtLink to="/orders/create">
                  <FileText class="mr-2 h-4 w-4" />
                  Create New Order
                </NuxtLink>
              </Button>
              <Button as-child variant="outline" class="w-full justify-start">
                <NuxtLink to="/customers/create">
                  <Users class="mr-2 h-4 w-4" />
                  Add New Customer
                </NuxtLink>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Performance</CardTitle>
              <CardDescription>This month's overview</CardDescription>
            </CardHeader>
            <CardContent>
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <span class="text-sm text-muted-foreground">Orders Created</span>
                  <span class="font-semibold">{{ data.performance.orders_created }}</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-sm text-muted-foreground">Payment Rate</span>
                  <span
                    class="font-semibold"
                    :class="data.performance.payment_rate >= 80 ? 'text-green-500' : 'text-yellow-500'"
                  >
                    {{ data.performance.payment_rate }}%
                  </span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-sm text-muted-foreground">Avg. Order Value</span>
                  <!-- fmt() converts KHR → USD for display -->
                  <span class="font-semibold">{{ fmt(data.performance.avg_bill_value) }}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </template>
    </div>
  </LayoutShell>
</template>