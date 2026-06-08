<script setup lang="ts">
import { ref, watch } from 'vue'
import { useApi } from '@/utils/api'
import { useToast } from '@/composables/useToast'

// ============================================================
// PROPS & EMITS
// ============================================================
const props = defineProps<{
  open: boolean
  request: Record<string, any> | null
  isLoading: boolean
}>()

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'submit', driverId: string): void
}>()

// ============================================================
// COMPOSABLES
// ============================================================
const api = useApi()
const { error: toastError } = useToast()

// ============================================================
// STATE
// ============================================================
const drivers         = ref<any[]>([])
const selectedDriver  = ref<string>('')
const isFetching      = ref(false)

// ============================================================
// FETCH DRIVERS when modal opens
// ============================================================
watch(
  () => props.open,
  async (val) => {
    if (!val) return
    selectedDriver.value = ''
    isFetching.value = true
    try {
      const res = await api.get('/api/v1/users/drivers')
      drivers.value = res.data ?? []
    } catch {
      toastError('Failed to load drivers.')
    } finally {
      isFetching.value = false
    }
  }
)

// ============================================================
// HANDLERS
// ============================================================
function close() {
  emit('update:open', false)
}

function handleSubmit() {
  if (!selectedDriver.value) return
  emit('submit', selectedDriver.value)
}
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="duration-200 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div
          class="absolute inset-0 bg-black/40 backdrop-blur-sm"
          @click="close"
        />

        <Transition
          appear
          enter-active-class="duration-200 ease-out"
          enter-from-class="opacity-0 scale-95 translate-y-2"
          enter-to-class="opacity-100 scale-100 translate-y-0"
          leave-active-class="duration-150 ease-in"
          leave-from-class="opacity-100 scale-100 translate-y-0"
          leave-to-class="opacity-0 scale-95 translate-y-2"
        >
          <div class="relative z-10 w-full max-w-md bg-white rounded-xl shadow-xl p-6 space-y-5">

            <div class="flex items-start justify-between">
              <div>
                <h2 class="text-lg font-bold text-slate-900">Assign Driver</h2>
                <p v-if="request?.customer_name" class="text-sm text-slate-500 mt-0.5">
                  For <span class="font-medium text-slate-700">{{ request.customer_name }}</span>
                </p>
              </div>
              <button
                class="text-slate-400 hover:text-slate-600 transition-colors text-xl leading-none"
                @click="close"
              >
                ✕
              </button>
            </div>

            <div
              v-if="request"
              class="bg-slate-50 rounded-lg p-3 text-sm space-y-1.5 border border-slate-100"
            >
              <div class="flex justify-between">
                <span class="text-slate-500">Service</span>
                <span class="font-medium text-slate-800">{{ request.service_name || '—' }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Address</span>
                <span class="font-medium text-slate-800 text-right max-w-[200px] truncate">
                  {{ request.address_details || '—' }}
                </span>
              </div>
            </div>

            <div class="space-y-1.5">
              <label class="text-sm font-medium text-slate-700">Select Driver</label>

              <div v-if="isFetching" class="text-sm text-slate-400 py-2">
                Loading drivers...
              </div>

              <div v-else-if="drivers.length === 0" class="text-sm text-slate-400 py-2">
                No drivers available.
              </div>

              <select
                v-else
                v-model="selectedDriver"
                class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 transition"
              >
                <option value="" disabled>Choose a driver…</option>
                <option
                  v-for="driver in drivers"
                  :key="driver.id"
                  :value="driver.id"
                >
                  {{ driver.fullname }}
                  <template v-if="driver.phone"> — {{ driver.phone }}</template>
                </option>
              </select>
            </div>

            <div class="flex items-center justify-end gap-3 pt-1">
              <button
                class="px-4 py-2 text-sm rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                :disabled="isLoading"
                @click="close"
              >
                Cancel
              </button>
              <button
                class="px-4 py-2 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                :disabled="!selectedDriver || isLoading || isFetching"
                @click="handleSubmit"
              >
                {{ isLoading ? 'Assigning...' : 'Assign Driver' }}
              </button>
            </div>

          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>