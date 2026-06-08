<!-- components/form/TimeSlotForm.vue -->
<script setup lang="ts">
const props = defineProps<{
  modelValue: {
    start_time: string
    end_time:   string
    label:      string
    status:  number
  }
}>()

const emit = defineEmits(['update:modelValue'])

const update = (field: string, value: any) => {
  const updated = { ...props.modelValue, [field]: value }

  // Auto-generate label from start/end time
  if (field === 'start_time' || field === 'end_time') {
    const start = field === 'start_time' ? value : props.modelValue.start_time
    const end   = field === 'end_time'   ? value : props.modelValue.end_time
    if (start && end) updated.label = `${start} – ${end}`
  }

  emit('update:modelValue', updated)
}
</script>

<template>
  <div class="space-y-4">

    <div class="grid grid-cols-2 gap-4">
      <div class="space-y-1.5">
        <label class="text-sm font-medium text-slate-700">Start Time</label>
        <input
          type="time"
          :value="modelValue.start_time"
          @change="update('start_time', ($event.target as HTMLInputElement).value)"
          class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      <div class="space-y-1.5">
        <label class="text-sm font-medium text-slate-700">End Time</label>
        <input
          type="time"
          :value="modelValue.end_time"
          @change="update('end_time', ($event.target as HTMLInputElement).value)"
          class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>
    </div>

    <div class="space-y-1.5">
      <label class="text-sm font-medium text-slate-700">Label</label>
      <input
        type="text"
        :value="modelValue.label"
        @input="update('label', ($event.target as HTMLInputElement).value)"
        placeholder="e.g. 08:00 – 10:00"
        class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
      />
      <p class="text-xs text-slate-400">Auto-generated from times, or override manually.</p>
    </div>

    <div class="space-y-1.5">
      <label class="text-sm font-medium text-slate-700">Status</label>
      <select
        :value="modelValue.status"
        @change="update('status', Number(($event.target as HTMLSelectElement).value))"
        class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
      >
        <option :value="1">Active</option>
        <option :value="0">Inactive</option>
      </select>
    </div>

  </div>
</template>