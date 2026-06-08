<script setup lang="ts">
import FormField from '@/components/form/FormField.vue'
import IconPicker from '@/components/ui/IconPicker.vue'

const props = defineProps<{
  modelValue: {
    icon: string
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
    
    <!-- ICON -->
    <div class="space-y-1.5">
      <label class="text-sm font-semibold text-slate-900">
        User Dashboard Icon
      </label>

      <IconPicker
        v-model="props.modelValue.icon"
        placeholder="Select dashboard icon"
      />
    </div>

    <!-- TITLE -->
    <div class="grid grid-cols-2 gap-4">

      <FormField
        label="Title Part 1"
        v-model="props.modelValue.title_part1"
        :placeholder="`e.g. Welcome to`"
        required
      />

      <FormField
        label="Title Part 2 (Highlighted)"
        v-model="props.modelValue.title_part2"
        :placeholder="`e.g. Your Dashboard`"
        required
      />

    </div>

    <!-- SUBTITLE -->
    <FormField
      component-type="textarea"
      label="Subtitle"
      v-model="props.modelValue.subtitle"
      :placeholder="`Description shown below dashboard title in ${selectedLang?.toUpperCase() || 'selected language'}`"
      :rows="3"
    />

  </div>
</template>