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

export interface ServiceFeeFormData {
  min_weight: string
  max_weight: string
  fee:        string
  currency:   string
  status:     number
  sort_order: string
}

const props = defineProps<{
  modelValue: ServiceFeeFormData
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: ServiceFeeFormData): void
}>()

const form = useVModel(props, 'modelValue', emit, { deep: true })
</script>

<template>
  <div class="space-y-4 p-1">

    <!-- Weight Range -->
    <div class="grid grid-cols-2 gap-4">
      <FormField
        label="Min Weight (kg)"
        type="number"
        min="0"
        step="0.5"
        v-model="form.min_weight"
        placeholder="e.g. 1"
        :required="true"
        description="Start of the weight range"
      />
      <FormField
        label="Max Weight (kg)"
        type="number"
        min="0"
        step="0.5"
        v-model="form.max_weight"
        placeholder="e.g. 3"
        :required="true"
        description="End of the weight range"
      />
    </div>

    <!-- Fee & Currency -->
    <div class="grid grid-cols-2 gap-4">
      <FormField
        label="Service Fee"
        type="number"
        min="0"
        v-model="form.fee"
        placeholder="e.g. 10000"
        :required="true"
        description="Fee amount in selected currency"
      />
      <div class="space-y-1.5">
        <Label class="text-xs font-semibold text-slate-600 uppercase tracking-wider">
          Currency
        </Label>
        <Select
          :model-value="form.currency"
          @update:model-value="form.currency = $event"
        >
          <SelectTrigger class="h-10 rounded-xl border-slate-200 bg-slate-50 focus:bg-white transition-colors">
            <SelectValue placeholder="Select currency" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="USD">
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">USD</span>
                US Dollar ($)
              </div>
            </SelectItem>
            <SelectItem value="KHR">
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded">KHR</span>
                Khmer Riel (៛)
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>

    <!-- Sort Order & Status -->
    <div class="grid grid-cols-2 gap-4">
      <FormField
        label="Sort Order"
        type="number"
        min="0"
        v-model="form.sort_order"
        placeholder="e.g. 1"
        description="Lower number appears first"
      />
      <div class="space-y-1.5">
        <Label class="text-xs font-semibold text-slate-600 uppercase tracking-wider">
          Status
        </Label>
        <Select
          :model-value="String(form.status)"
          @update:model-value="form.status = Number($event)"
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

  </div>
</template>
