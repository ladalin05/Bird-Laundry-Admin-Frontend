<script setup lang="ts">
import { ref, computed, watch } from 'vue'

// ============================================================
// PROPS & EMITS
// ============================================================
const props = defineProps<{
  open: boolean
  customerName?: string
  isLoading?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'submit', reason: string): void
}>()

// ============================================================
// STATE
// ============================================================
const reason    = ref('')
const focused   = ref(false)
const MAX_CHARS = 300

const charCount   = computed(() => reason.value.length)
const isOverLimit = computed(() => charCount.value > MAX_CHARS)
const canSubmit   = computed(
  () => reason.value.trim().length > 0 && !isOverLimit.value && !props.isLoading
)

// Reset on open
watch(
  () => props.open,
  (val) => { if (val) reason.value = '' }
)

// ============================================================
// HANDLERS
// ============================================================
function close() {
  if (props.isLoading) return
  emit('update:open', false)
}

function submit() {
  if (!canSubmit.value) return
  emit('submit', reason.value.trim())
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') close()
  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') submit()
}
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm"
        @click.self="close"
        @keydown="onKeydown"
      >
        <Transition
          appear
          enter-active-class="transition duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
          enter-from-class="opacity-0 translate-y-3 scale-95"
          enter-to-class="opacity-100 translate-y-0 scale-100"
        >
          <div 
            class="relative w-full max-w-[460px] bg-white rounded-[14px] shadow-2xl overflow-hidden flex flex-col border border-black/5"
            role="dialog" 
            aria-modal="true" 
            aria-labelledby="rr-title"
          >
            <div class="h-[3px] w-full bg-gradient-to-r from-red-500 via-rose-400 to-rose-300 shrink-0" />

            <div class="flex items-start gap-3 p-5 pb-4">
              <div class="shrink-0 w-9 h-9 rounded-lg bg-red-50 text-red-500 border border-red-100 flex items-center justify-center">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="15" y1="9" x2="9" y2="15"/>
                  <line x1="9" y1="9" x2="15" y2="15"/>
                </svg>
              </div>

              <div class="flex-1 min-w-0">
                <h2 id="rr-title" class="text-[15px] font-bold text-slate-900 tracking-tight mb-1">Reject Request</h2>
                <p class="text-sm text-slate-500 leading-relaxed">
                  You're about to reject
                  <strong class="text-slate-900 font-semibold">{{ customerName ?? 'this customer' }}</strong>'s collection request.
                </p>
              </div>

              <button 
                class="shrink-0 w-7 h-7 rounded-md border border-slate-200 bg-transparent text-slate-400 flex items-center justify-center hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                :disabled="isLoading" 
                @click="close" 
                aria-label="Close"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            <div class="h-px bg-slate-200 mx-5" />

            <div class="p-5 pt-4 pb-3 flex flex-col gap-2.5">
              <label class="text-[11px] font-bold text-slate-600 tracking-wider uppercase flex items-center gap-1" for="rr-reason">
                Reason for rejection
                <span class="text-red-500">*</span>
              </label>

              <div 
                class="relative rounded-lg border-2 bg-slate-50 transition-all"
                :class="[
                  isOverLimit ? 'border-red-600 ring-4 ring-red-600/10' : 
                  focused ? 'border-red-500 bg-white ring-4 ring-red-500/10' : 'border-slate-200'
                ]"
              >
                <textarea
                  id="rr-reason"
                  v-model="reason"
                  rows="4"
                  placeholder="e.g. Address is outside our service area..."
                  class="w-full p-3 pb-7 text-[13.5px] leading-relaxed text-slate-900 bg-transparent border-none outline-none resize-none rounded-lg placeholder:text-slate-400"
                  :disabled="isLoading"
                  @focus="focused = true"
                  @blur="focused = false"
                />
                <div 
                  class="absolute bottom-2 right-2.5 text-[11px] tabular-nums transition-colors"
                  :class="isOverLimit ? 'text-red-600 font-bold' : 'text-slate-400'"
                >
                  {{ charCount }} / {{ MAX_CHARS }}
                </div>
              </div>

              <div class="flex flex-wrap gap-1.5">
                <button
                  v-for="chip in [
                    'Outside service area',
                    'Slot unavailable',
                    'Incomplete address',
                    'Service not available',
                  ]"
                  :key="chip"
                  class="px-2.5 py-1 rounded-full border border-slate-200 bg-white text-[11.5px] text-slate-500 hover:border-red-200 hover:text-red-500 hover:bg-red-50 transition-all disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                  :disabled="isLoading"
                  @click="reason = chip"
                >
                  {{ chip }}
                </button>
              </div>
            </div>

            <div class="flex items-center justify-between p-5 pt-3 pb-4.5 gap-3">
              <span class="text-[11px] text-slate-300 whitespace-nowrap hidden sm:inline">⌘ + Enter to submit</span>
              <div class="flex items-center gap-2 ml-auto">
                <button 
                  class="px-4 py-1.5 rounded-md border border-slate-200 bg-white text-slate-600 text-sm font-medium hover:bg-slate-50 hover:border-slate-300 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                  :disabled="isLoading" 
                  @click="close"
                >
                  Cancel
                </button>
                <button 
                  class="flex items-center gap-2 px-5 py-1.5 rounded-md bg-red-500 text-white text-sm font-semibold hover:bg-red-600 active:translate-y-0 hover:-translate-y-0.5 disabled:opacity-45 disabled:cursor-not-allowed disabled:transform-none transition-all tracking-tight"
                  :disabled="!canSubmit" 
                  @click="submit"
                >
                  <span v-if="isLoading" class="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  {{ isLoading ? 'Rejecting…' : 'Reject Request' }}
                </button>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>