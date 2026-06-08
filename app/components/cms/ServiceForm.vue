<script setup lang="ts">
import { watch } from 'vue'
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

const update = (field: string, value: any) => {
  emit('update:modelValue', { ...props.modelValue, [field]: value })
}
</script>

<template>
  <div class="space-y-4 p-1">
    <div class="grid grid-cols-2 gap-4">
      <div class="space-y-1.5">
        <label class="text-sm font-semibold text-slate-900">Service Icon</label>
        <IconPicker
          :model-value="props.modelValue.icon"
          placeholder="Select icon"
          @update:model-value="update('icon', $event)"
        />
      </div>
      <FormField
        type="number"
        label="Sort Order"
        :model-value="props.modelValue.sort_order"
        @update:model-value="update('sort_order', $event)"
      />
    </div>

    <FormField
      label="Service Title"
      :model-value="props.modelValue.title"
      :placeholder="`Title in ${selectedLang?.toUpperCase() || 'Selected Language'}`"
      required
      @update:model-value="update('title', $event)"
    />

    <FormField
      component-type="textarea"
      label="Service Description"
      :model-value="props.modelValue.description"
      :placeholder="`Description in ${selectedLang?.toUpperCase() || 'Selected Language'}`"
      :rows="4"
      @update:model-value="update('description', $event)"
    />

    <div v-if="selectedLang" class="p-3 bg-blue-50 border border-blue-100 rounded-lg text-[11px] text-blue-700 flex items-start gap-2 italic mt-4">
      <span class="mt-0.5">ℹ️</span>
      <span>Note: You are currently editing the <strong>{{ selectedLang.toUpperCase() }}</strong> version. Ensure the content matches the target language.</span>
    </div>
  </div>
</template>