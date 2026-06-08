<script setup lang="ts">
import { computed, ref } from 'vue'
import FormModal from '@/components/form/FormModal.vue'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Globe, Columns, CheckCircle2 } from 'lucide-vue-next'

const props = defineProps<{
  open: boolean
  title: string
  lang?: string
  mode?: 'create' | 'edit' | 'view'
  loading?: boolean
  maxWidth?: string
  referenceData?: any
  supportedLangs?: string[]
}>()

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'update:lang', value: string): void
  (e: 'save'): void
  (e: 'copy-reference'): void
}>()

const handleUpdateOpen = (value: boolean) => {
  emit('update:open', value)
}

const handleLangSwitch = (targetLang: string) => {
  if (props.lang !== targetLang) {
    emit('update:lang', targetLang)
  }
}

const handleSave = () => {
  emit('save')
}
</script>

<template>
  <FormModal
    :open="open"
    @update:open="handleUpdateOpen"
    :mode="mode"
    :loading="loading"
    :max-width="maxWidth || 'sm:max-w-4xl'"
    @save="handleSave"
  >
    <template #title>
      <div class="flex items-center justify-between w-full pr-8">
        <div class="flex items-center gap-3">
          <div class="p-2 bg-primary/10 rounded-xl">
            <Globe class="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 class="text-lg font-bold tracking-tight text-slate-900">{{ title }}</h3>
            <p v-if="lang" class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
              Editing in {{ lang === 'en' ? 'English' : 'Khmer' }}
            </p>
          </div>
        </div>

        <!-- Localization Hub Controls -->
        <div v-if="lang" class="flex items-center gap-6">
          <!-- Language Tabs (Segmented Control) -->
          <div class="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-sm">
            <button
              v-for="l in (supportedLangs || ['en', 'km'])"
              :key="l"
              @click="handleLangSwitch(l)"
              type="button"
              :class="[
                'flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-all duration-200',
                lang === l 
                  ? 'bg-white text-primary shadow-sm scale-100' 
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50 scale-95 opacity-70'
              ]"
            >
              <span class="uppercase">{{ l }}</span>
              <CheckCircle2 v-if="l === 'km' && referenceData" class="w-3 h-3 text-green-500" />
            </button>
          </div>

        </div>
      </div>
    </template>

    <slot />
  </FormModal>
</template>

<style scoped>
:deep(.transition-all) {
  transition-property: all;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 300ms;
}
</style>
