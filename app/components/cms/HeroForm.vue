<script setup lang="ts">
import FormField from '@/components/form/FormField.vue'

const props = defineProps<{
  modelValue: {
    image_url: string
    badge: string
    title_main: string
    title_highlight: string
    subtitle: string
    request_pickup_text: string
    view_pricing_text: string
  }
  referenceData?: any
  errors?: Record<string, string>
}>()

const emit = defineEmits(['update:modelValue', 'copy-reference'])

const handleCopy = () => {
  emit('copy-reference')
}
</script>

<template>
  <div class="space-y-6 p-1">
    <!-- Header with Copy Action -->
    <div v-if="referenceData" class="flex items-center justify-between pb-2 border-b">
      <div class="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Content Editor</div>
      <button 
        type="button"
        @click="handleCopy"
        class="text-[10px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 rounded-lg border border-blue-100 transition-all hover:bg-blue-100"
      >
        <span>📋 Copy from English</span>
      </button>
    </div>

    <div :class="['grid gap-8', referenceData ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1']">
      <!-- MAIN FORM -->
      <div class="space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="space-y-4">
            <FormField 
              label="Badge Text" 
              v-model="props.modelValue.badge" 
              placeholder="e.g. #1 Laundry in Cambodia"
              :required="true"
              :error="errors?.badge"
            />
            <FormField 
              label="Main Title" 
              v-model="props.modelValue.title_main" 
              placeholder="Laundry, picked up and"
              :required="true"
              :error="errors?.title_main"
            />
            <FormField 
              label="Title Highlight" 
              v-model="props.modelValue.title_highlight" 
              placeholder="delivered to your door"
              :required="true"
              :error="errors?.title_highlight"
            />
            <FormField 
              component-type="textarea"
              label="Subtitle" 
              v-model="props.modelValue.subtitle" 
              placeholder="Brief brand story..."
              :required="true"
              :rows="4"
              :error="errors?.subtitle"
            />
          </div>
          <div class="space-y-4">
            <div class="space-y-2">
              <FormField 
                label="Hero Image URL" 
                v-model="props.modelValue.image_url" 
                placeholder="https://..." 
              />
              <!-- Image Preview -->
              <div v-if="props.modelValue.image_url" class="mt-2 rounded-lg border bg-slate-50 overflow-hidden aspect-video relative group">
                <img :src="props.modelValue.image_url" alt="Hero Preview" class="w-full h-full object-cover transition-transform group-hover:scale-105" />
              </div>
              <div v-else class="mt-2 rounded-lg border border-dashed border-slate-300 aspect-video flex flex-col items-center justify-center text-slate-400 bg-slate-50/50 text-xs">
                No Image Preview
              </div>
            </div>
            
            <div class="grid grid-cols-2 gap-4">
              <FormField 
                label="Primary Btn" 
                v-model="props.modelValue.request_pickup_text"
                :required="true"
                :error="errors?.request_pickup_text"
              />
              <FormField 
                label="Secondary Btn" 
                v-model="props.modelValue.view_pricing_text"
                :required="true"
                :error="errors?.view_pricing_text"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- REFERENCE PANEL (SIDE-BY-SIDE) -->
      <div v-if="referenceData" class="space-y-4 bg-slate-50/80 p-5 rounded-2xl border border-dashed border-slate-200">
        <div class="flex items-center justify-between mb-2">
          <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">English Reference (Read-only)</div>
          <div class="px-2 py-0.5 bg-slate-200 text-slate-600 rounded text-[9px] font-bold">ORIGINAL</div>
        </div>

        <div class="space-y-5">
          <div v-for="(val, key) in {
            'Badge': referenceData.badge,
            'Title': referenceData.title_main,
            'Highlight': referenceData.title_highlight,
            'Subtitle': referenceData.subtitle,
            'Primary Button': referenceData.request_pickup_text,
            'Secondary Button': referenceData.view_pricing_text
          }" :key="key" class="space-y-1">
            <div class="text-[10px] font-bold text-slate-400">{{ key }}</div>
            <div class="text-sm text-slate-600 bg-white p-3 rounded-xl border border-slate-100 leading-relaxed shadow-sm">
              {{ val || '(Empty)' }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
