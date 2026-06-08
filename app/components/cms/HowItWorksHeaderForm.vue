<script setup lang="ts">
import FormField from '@/components/form/FormField.vue'
import IconPicker from '@/components/ui/IconPicker.vue'

const props = defineProps<{
  modelValue: {
    icon: string
    title_part1: string
    title_part2: string
  }
  selectedLang?: string
}>()

const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <div class="space-y-4 p-1">
    <div class="space-y-1.5">
      <label class="text-sm font-semibold text-slate-900">Section Icon</label>
      <IconPicker 
        v-model="props.modelValue.icon" 
        placeholder="Select icon" 
      />
    </div>

    <div class="grid grid-cols-2 gap-4">
      <FormField
        label="Title Part 1"
        v-model="props.modelValue.title_part1"
        :placeholder="`e.g. How It`"
        required
      />
      <FormField
        label="Title Part 2 (Highlighted)"
        v-model="props.modelValue.title_part2"
        :placeholder="`e.g. Works`"
        required
      />
    </div>

    <div v-if="selectedLang" class="p-3 bg-blue-50 border border-blue-100 rounded-lg text-[11px] text-blue-700 flex items-start gap-2 italic mt-4">
      <span class="mt-0.5">ℹ️</span>
      <span>Note: You are currently editing the <strong>{{ selectedLang.toUpperCase() }}</strong> version. Ensure the content matches the target language.</span>
    </div>
  </div>
</template>
