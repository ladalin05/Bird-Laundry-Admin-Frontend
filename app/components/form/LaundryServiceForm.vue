<script setup lang="ts">
import { computed, watch, nextTick } from 'vue'
import { useVModel } from '@vueuse/core'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Zap, Clock } from 'lucide-vue-next'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import FormField from '@/components/form/FormField.vue'

interface LaundryServiceFormData {
  id?: string
  name: string
  base_price_1kg: string
  currency: string
  discount: string
  is_express: number
  duration_hours: number
  wash_type: 'WF' | 'WI'
  status: number
}

const props = defineProps<{
  modelValue: LaundryServiceFormData
  selectedLang?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: LaundryServiceFormData): void
}>()

const form = useVModel(props, 'modelValue', emit, { deep: true })

// When lang changes, preserve all non-translatable fields
watch(
  () => props.selectedLang,
  () => {
    const preserved = {
      base_price_1kg: form.value.base_price_1kg,
      currency:       form.value.currency,
      is_express:     form.value.is_express,
      duration_hours: form.value.duration_hours,
      wash_type:      form.value.wash_type,
      status:         form.value.status,
    }
    nextTick(() => {
      Object.assign(form.value, preserved)
    })
  }
)

const isExpress = computed(() => form.value.is_express === 1)

const durationOptions = [
  { label: '2 hours',           value: 2  },
  { label: '4 hours',           value: 4  },
  { label: '6 hours',           value: 6  },
  { label: '8 hours',           value: 8  },
  { label: '12 hours',          value: 12 },
  { label: '24 hours (1 day)',  value: 24 },
  { label: '48 hours (2 days)', value: 48 },
  { label: '72 hours (3 days)', value: 72 },
]

// When express toggle changes, auto-set sensible default duration
const onExpressToggle = () => {
  const next = form.value.is_express === 1 ? 0 : 1
  form.value.is_express = next
  if (form.value.duration_hours === (next === 1 ? 24 : 4)) {
    form.value.duration_hours = next === 1 ? 4 : 24
  }
}
</script>

<template>
  <div class="space-y-4 p-1">

    <!-- Service Name -->
    <FormField
      label="Service Name"
      v-model="form.name"
      placeholder="e.g. Delicate Wash"
      :required="true"
    />

    <!-- Pricing Row -->
    <div class="grid grid-cols-2 gap-4">
      <FormField
        label="Base Price (per kg)"
        type="number"
        min="0"
        step="0.01"
        v-model="form.base_price_1kg"
        placeholder="0.00"
      />

      <!-- Currency -->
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
                <span class="text-xs font-bold text-green-600 bg-green-50 px-1.5 py-0.5 rounded">$</span>
                USD
              </div>
            </SelectItem>
            <SelectItem value="KHR">
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded">៛</span>
                KHR
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>

    <!-- Discount -->
    <div class="relative">
      <FormField
        label="Discount (%)"
        type="number"
        min="0"
        max="100"
        step="0.01"
        v-model="form.discount"
        placeholder="e.g. 10"
        description="Leave empty for no discount. Enter a percentage (0–100)."
      />
      <div
        v-if="form.discount && Number(form.discount) > 0"
        class="absolute right-3 top-8 flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-lg pointer-events-none"
      >
        {{ form.discount }}% OFF
      </div>
    </div>

    <!-- Wash Type & Express Row -->
    <div class="grid grid-cols-2 gap-4">

      <!-- Wash Type -->
      <div class="space-y-1.5">
        <Label class="text-xs font-semibold text-slate-600 uppercase tracking-wider">
          Wash Type
        </Label>
        <Select
          :model-value="form.wash_type"
          @update:model-value="form.wash_type = $event as 'WF' | 'WI'"
        >
          <SelectTrigger class="h-10 rounded-xl border-slate-200 bg-slate-50 focus:bg-white transition-colors">
            <SelectValue placeholder="Select wash type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="WF">
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">WF</span>
                Wash & Fold
              </div>
            </SelectItem>
            <SelectItem value="WI">
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold text-violet-600 bg-violet-50 px-1.5 py-0.5 rounded">WI</span>
                Wash & Iron
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <!-- Is Express -->
      <div class="space-y-1.5">
        <Label class="text-xs font-semibold text-slate-600 uppercase tracking-wider">
          Express Service
        </Label>
        <div class="flex items-center gap-3 h-10 px-3 rounded-xl border border-slate-200 bg-slate-50">
          <Switch
            :checked="isExpress"
            class="data-[state=checked]:bg-amber-500"
            @click="onExpressToggle"
          />
          <div class="flex items-center gap-1.5">
            <Zap
              class="w-3.5 h-3.5 transition-colors"
              :class="isExpress ? 'text-amber-500' : 'text-slate-300'"
            />
            <span
              class="text-xs font-semibold transition-colors"
              :class="isExpress ? 'text-amber-600' : 'text-slate-400'"
            >
              {{ isExpress ? 'Express' : 'Standard' }}
            </span>
          </div>
        </div>
      </div>

    </div>

    <!-- Duration -->
    <div class="space-y-1.5">
      <Label class="text-xs font-semibold text-slate-600 uppercase tracking-wider">
        Ready In (Duration)
      </Label>
      <Select
        :model-value="String(form.duration_hours)"
        @update:model-value="form.duration_hours = Number($event)"
      >
        <SelectTrigger class="h-10 rounded-xl border-slate-200 bg-slate-50 focus:bg-white transition-colors">
          <SelectValue placeholder="Select duration" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            v-for="opt in durationOptions"
            :key="opt.value"
            :value="String(opt.value)"
          >
            <div class="flex items-center gap-2">
              <Clock class="w-3.5 h-3.5 text-slate-400" />
              {{ opt.label }}
            </div>
          </SelectItem>
        </SelectContent>
      </Select>
      <p class="text-[10px] text-slate-400">Express: typically 4h · Standard: typically 24h</p>
    </div>

    <!-- Status -->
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
</template>
