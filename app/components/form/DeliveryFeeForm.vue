<script setup lang="ts">
import { useVModel } from '@vueuse/core'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import FormField from '@/components/form/FormField.vue'

interface DeliveryFeeFormData {
  base_fee:   string
  fee_per_kg: string
  is_active:  number
}

const props = defineProps<{
  modelValue: DeliveryFeeFormData
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: DeliveryFeeFormData): void
}>()

const form = useVModel(props, 'modelValue', emit, { deep: true })
</script>

<template>
  <div class="space-y-4 p-1">

    <!-- Base Fee -->
    <FormField
      label="Base Fee (៛)"
      type="number"
      v-model="form.base_fee"
      placeholder="e.g. 5500"
      :required="true"
      description="Flat fee charged per delivery"
    />

    <!-- Fee per kg -->
    <FormField
      label="Fee per kg (៛)"
      type="number"
      v-model="form.fee_per_kg"
      placeholder="e.g. 2500"
      :required="true"
      description="Additional fee charged per kilogram of package weight"
    />

    <!-- Status -->
    <div class="space-y-1.5">
      <Label class="text-xs font-semibold text-slate-600 uppercase tracking-wider">
        Status
      </Label>
      <Select
        :model-value="String(form.is_active)"
        @update:model-value="form.is_active = Number($event)"
      >
        <SelectTrigger class="h-10 rounded-xl border-slate-200 bg-slate-50 focus:bg-white transition-colors">
          <SelectValue placeholder="Select status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="1">
            <div class="flex items-center gap-2">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
              Active
            </div>
          </SelectItem>
          <SelectItem value="0">
            <div class="flex items-center gap-2">
              <span class="w-1.5 h-1.5 rounded-full bg-slate-300 inline-block" />
              Inactive
            </div>
          </SelectItem>
        </SelectContent>
      </Select>
    </div>

  </div>
</template>