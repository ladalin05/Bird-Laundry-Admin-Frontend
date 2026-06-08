<script setup lang="ts">
import FormField from '@/components/form/FormField.vue'
import IconPicker from '@/components/ui/IconPicker.vue'

const props = defineProps<{
  modelValue: {
    icon: string
    sort_order: number | string
    title: string
    description: string
  }
  selectedLang?: string
}>()

const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <div class="space-y-4 p-1">
    <div class="grid grid-cols-2 gap-4">
      <div class="space-y-1.5">
        <label class="text-sm font-semibold text-slate-900">Step Icon</label>
        <IconPicker 
          v-model="props.modelValue.icon" 
          placeholder="Select icon" 
        />
      </div>
      <FormField 
        type="number"
        label="Sort Order" 
        v-model="props.modelValue.sort_order" 
      />
    </div>
    
    <FormField 
      label="Step Title" 
      v-model="props.modelValue.title" 
      :placeholder="`Title in ${selectedLang?.toUpperCase() || 'Selected Language'}`" 
      required
    />
    
    <FormField 
      component-type="textarea"
      label="Step Description" 
      v-model="props.modelValue.description" 
      :placeholder="`Description in ${selectedLang?.toUpperCase() || 'Selected Language'}`" 
      :rows="4"
    />

    <div v-if="selectedLang" class="p-3 bg-blue-50 border border-blue-100 rounded-lg text-[11px] text-blue-700 flex items-start gap-2 italic mt-4">
      <span class="mt-0.5">ℹ️</span>
      <span>Note: You are currently editing the <strong>{{ selectedLang.toUpperCase() }}</strong> version. Ensure the content matches the target language.</span>
    </div>
  </div>
</template>
