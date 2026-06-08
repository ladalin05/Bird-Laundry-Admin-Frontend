<script setup lang="ts">
import { ref, watch } from 'vue'
import { useApi } from '@/utils/api'
import { useToast } from '@/composables/useToast'

// ============================================================
// PROPS & EMITS
// ============================================================
const props = defineProps<{
  open: boolean
  requestId: string | null
}>()

const emit = defineEmits<{
  (e: 'update:open', val: boolean): void
}>()

// ============================================================
// STATE
// ============================================================
const api   = useApi()
const { error: toastError } = useToast()

const isLoading = ref(false)
const data      = ref<any | null>(null)

// ============================================================
// FETCH DETAIL
// ============================================================
async function fetchDetail(id: string) {
  isLoading.value = true
  data.value = null
  try {
    const res  = await api.get(`/api/v1/operation/request-collection/${id}`)
    data.value = res.data ?? null
  } catch {
    toastError('Failed to load request detail.')
    emit('update:open', false)
  } finally {
    isLoading.value = false
  }
}

watch(
  () => props.requestId,
  (id) => { if (id && props.open) fetchDetail(id) },
  { immediate: true }
)

watch(
  () => props.open,
  (val) => { if (val && props.requestId) fetchDetail(props.requestId) }
)

// ============================================================
// HELPERS
// ============================================================
function close() {
  emit('update:open', false)
}

function fmtDate(v: string | null) {
  if (!v) return '—'
  return new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function fmtPrice(v: any) {
  if (v == null) return '—'
  return 'KHR ' + Number(v).toFixed(2)
}
const statusMap: Record<string, { label: string; class: string }> = {
  PENDING:   { label: 'Pending',   class: 'bg-yellow-50 text-yellow-600 border-yellow-200' },
  CONFIRMED: { label: 'Confirmed', class: 'bg-green-50  text-green-600  border-green-200'  },
  ASSIGNED:  { label: 'Assigned',  class: 'bg-blue-50   text-blue-600   border-blue-200'   },
  CANCELLED: { label: 'Cancelled', class: 'bg-red-50    text-red-600    border-red-200'     },
}
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="open"
        class="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
        @click.self="close"
      >
        <div class="bg-white rounded-xl border border-slate-200 w-full max-w-lg max-h-[90vh] flex flex-col shadow-lg">

          <!-- HEADER -->
          
          <!-- HEADER -->
          <div class="flex items-center justify-between px-[18px] py-[14px] border-b border-slate-100 shrink-0">
            <div class="flex items-center gap-2.5">
              <div class="w-[34px] h-[34px] rounded-lg bg-blue-50 flex items-center justify-center">
                <svg class="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <div>
                <p class="text-[13px] font-medium text-slate-800 leading-tight">Collection Request</p>
                <p class="text-[11px] text-slate-400 font-mono leading-tight">Order #{{ data?.order_tracking ?? '—' }}</p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <span
                v-if="data"
                :class="`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${(statusMap[data.status] ?? { class: 'bg-slate-50 text-slate-500 border-slate-200' }).class}`"
              >{{ (statusMap[data.status] ?? { label: data.status }).label }}</span>
              <button
                class="w-7 h-7 rounded-md border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
                @click="close"
              >
                <svg class="w-[15px] h-[15px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <!-- LOADING -->
          <div v-if="isLoading" class="flex-1 flex items-center justify-center py-16">
            <div class="flex flex-col items-center gap-3 text-slate-400">
              <svg class="w-6 h-6 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>
              <span class="text-sm">Loading detail…</span>
            </div>
          </div>

          <!-- CONTENT -->
          <div v-else-if="data" class="flex-1 overflow-y-auto px-5 py-4 space-y-4">

            <div class="grid grid-cols-2 gap-3">
              <div class="bg-slate-50 rounded-lg p-3">
                <p class="text-[10px] uppercase tracking-wide text-slate-400 mb-1">Pickup</p>
                <p class="text-sm font-medium text-slate-800">{{ fmtDate(data.pickup_date) }}</p>
                <p class="text-xs text-slate-500">{{ data.pickup_time ?? '—' }}</p>
              </div>
              <div class="bg-slate-50 rounded-lg p-3">
                <p class="text-[10px] uppercase tracking-wide text-slate-400 mb-1">Delivery</p>
                <p class="text-sm font-medium text-slate-800">{{ fmtDate(data.delivery_date) }}</p>
                <p class="text-xs text-slate-500">{{ data.delivery_time ?? '—' }}</p>
              </div>
            </div>

            <!-- Customer -->
            <div class="border border-slate-100 rounded-lg overflow-hidden">
              <div class="px-3 py-2 bg-slate-50 border-b border-slate-100">
                <p class="text-xs font-medium text-slate-500">Customer</p>
              </div>
              <div class="px-3 py-2.5 space-y-2">
                <div class="flex justify-between text-sm">
                  <span class="text-slate-400">Name</span>
                  <span class="font-medium text-slate-800">{{ data.customer_name ?? '—' }}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-slate-400">Phone</span>
                  <span class="text-slate-700">{{ data.customer_phone ?? '—' }}</span>
                </div>
              </div>
            </div>

            <!-- Address -->
            <div class="border border-slate-100 rounded-lg overflow-hidden">
              <div class="px-3 py-2 bg-slate-50 border-b border-slate-100">
                <p class="text-xs font-medium text-slate-500">Address</p>
              </div>
              <div class="px-3 py-2.5 space-y-2">
                <div class="flex justify-between text-sm">
                  <span class="text-slate-400">Coordinates</span>
                  <span class="font-mono text-xs text-slate-600">{{ data.address_lat }}, {{ data.address_lng }}</span>
                </div>
                <div class="flex justify-between items-start gap-4 text-sm">
                  <span class="text-slate-400 shrink-0">Details</span>
                  <span class="text-slate-700 text-right">{{ data.address_details ?? '—' }}</span>
                </div>
              </div>
            </div>

            <!-- Service -->
            <div class="border border-slate-100 rounded-lg overflow-hidden">
              <div class="px-3 py-2 bg-slate-50 border-b border-slate-100">
                <p class="text-xs font-medium text-slate-500">Service</p>
              </div>
              <div class="px-3 py-2.5 space-y-2">
                <div class="flex justify-between items-center text-sm">
                  <span class="text-slate-400">Name</span>
                  <div class="flex items-center gap-1.5">
                    <span class="font-medium text-slate-800">{{ data.service_name ?? '—' }}</span>
                    <span
                      v-if="data.service_express"
                      class="px-1.5 py-0.5 rounded text-[8px] font-black border tracking-tighter bg-amber-50 text-amber-600 border-amber-100"
                    >EXPRESS</span>
                  </div>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-slate-400">Price / kg</span>
                  <span class="text-slate-700">{{ fmtPrice(data.service_price) }}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-slate-400">Increment / kg</span>
                  <span class="text-slate-700">{{ fmtPrice(data.service_increment) }}</span>
                </div>
              </div>
            </div>

          </div>

          <!-- FOOTER -->
          <div class="px-5 py-3 border-t border-slate-100 flex justify-end shrink-0">
            <button
              class="px-4 py-1.5 text-sm rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors"
              @click="close"
            >
              Close
            </button>
          </div>

        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.15s ease; }
.fade-enter-from, .fade-leave-to       { opacity: 0; }
</style>