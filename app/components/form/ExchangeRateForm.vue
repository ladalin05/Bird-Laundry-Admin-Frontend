<script setup lang="ts">
import { computed } from 'vue'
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

// ============================================================
// INTERFACE
// ============================================================
interface ExchangeRateFormData {
  id?:            string
  from_currency:  string
  to_currency:    string
  slug:           string     // ✅ added
  rate:           number
  effective_date: string
}

// ============================================================
// PROPS & EMIT
// ============================================================
const props = defineProps<{
  modelValue: ExchangeRateFormData
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: ExchangeRateFormData): void
}>()

const form = useVModel(props, 'modelValue', emit, { deep: true })

// ✅ Auto-generate slug whenever currencies change
const updateCurrency = (field: 'from_currency' | 'to_currency', value: string) => {
  form.value[field] = value
  form.value.slug   = `${form.value.from_currency.toLowerCase()}-${form.value.to_currency.toLowerCase()}`
}

// Currency options
const currencyOptions = ['USD', 'KHR', 'THB', 'EUR', 'GBP']
</script>

<template>
  <div class="space-y-4 p-1">

    <!-- From Currency -->
    <div class="space-y-1.5">
      <Label class="text-xs font-semibold text-slate-600 uppercase tracking-wider">
        From Currency <span class="text-red-500">*</span>
      </Label>
      <Select
        :model-value="form.from_currency"
        @update:model-value="updateCurrency('from_currency', $event)"
      >
        <SelectTrigger class="h-10 rounded-xl border-slate-200 bg-slate-50 focus:bg-white transition-colors">
          <SelectValue placeholder="Select currency" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            v-for="currency in currencyOptions"
            :key="currency"
            :value="currency"
          >
            {{ currency }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>

    <!-- To Currency -->
    <div class="space-y-1.5">
      <Label class="text-xs font-semibold text-slate-600 uppercase tracking-wider">
        To Currency <span class="text-red-500">*</span>
      </Label>
      <Select
        :model-value="form.to_currency"
        @update:model-value="updateCurrency('to_currency', $event)"
      >
        <SelectTrigger class="h-10 rounded-xl border-slate-200 bg-slate-50 focus:bg-white transition-colors">
          <SelectValue placeholder="Select currency" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            v-for="currency in currencyOptions"
            :key="currency"
            :value="currency"
          >
            {{ currency }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>

    <!-- Slug (read-only, auto-generated) -->
    <div class="space-y-1.5">
      <Label class="text-xs font-semibold text-slate-600 uppercase tracking-wider">
        Slug
      </Label>
      <div class="h-10 rounded-xl border border-slate-200 bg-slate-100 px-3 flex items-center">
        <span class="text-sm font-mono text-slate-500">{{ form.slug || '—' }}</span>
      </div>
      <p class="text-[11px] text-slate-400">Auto-generated from selected currencies</p>
    </div>

    <!-- Rate -->
    <FormField
      label="Rate"
      type="number"
      v-model="form.rate"
      placeholder="e.g. 0.000244"
      :required="true"
      description="How much 1 unit of From currency equals in To currency"
    />

    <!-- Effective Date -->
    <FormField
      label="Effective Date"
      type="date"
      v-model="form.effective_date"
      :required="true"
    />

  </div>
</template>