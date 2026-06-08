<script setup lang="ts">
import FormField from '@/components/form/FormField.vue'
import IconPicker from '@/components/ui/IconPicker.vue'

const props = defineProps<{
  modelValue: {
    icon: string
    badge: string
    title_part1: string
    title_part2: string
    subtitle: string
  }
  selectedLang?: string
}>()

const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <div class="space-y-4 p-1">
    <div class="grid grid-cols-2 gap-4">
      <div class="space-y-1.5">
        <label class="text-sm font-semibold text-slate-900">Section Icon</label>
        <IconPicker 
          v-model="props.modelValue.icon" 
          placeholder="Select icon" 
        />
      </div>
      <FormField
        label="Badge Text"
        v-model="props.modelValue.badge"
        :placeholder="`e.g. Our Services`"
      />
    </div>

    <div class="grid grid-cols-2 gap-4">
      <FormField
        label="Title Part 1"
        v-model="props.modelValue.title_part1"
        :placeholder="`e.g. What We`"
        required
      />
      <FormField
        label="Title Part 2 (Highlighted)"
        v-model="props.modelValue.title_part2"
        :placeholder="`e.g. Offer`"
        required
      />
    </div>

    <FormField
      component-type="textarea"
      label="Subtitle"
      v-model="props.modelValue.subtitle"
      :placeholder="`Description shown below the title in ${selectedLang?.toUpperCase() || 'selected language'}`"
      :rows="3"
    />

  </div>
</template>
