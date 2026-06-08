<script setup lang="ts">
import { watch } from 'vue'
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
import IconPicker from '@/components/ui/IconPicker.vue'

interface OrderStatusFormData {
  id?: string
  slug: string
  icon: string
  label: string
  sort_order: number
  status: number
}

const props = defineProps<{
  modelValue: OrderStatusFormData
  selectedLang?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: OrderStatusFormData): void
}>()

const form = useVModel(props, 'modelValue', emit, { deep: true })

// ============================================================
// AUTO SLUG — only when creating (no id yet)
// ============================================================
const toSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')   // remove special chars
    .replace(/[\s_]+/g, '-')    // spaces/underscores → hyphens
    .replace(/-+/g, '-')        // collapse multiple hyphens
    .replace(/^-+|-+$/g, '')    // trim leading/trailing hyphens

watch(
  () => form.value.label,
  (val) => {
    if (!form.value.id) {
      form.value.slug = toSlug(val)
    }
  }
)
</script>

<template>
  <div class="space-y-4 p-1">

    <!-- Label (translated) -->
    <FormField
      label="Label"
      v-model="form.label"
      :placeholder="`e.g. Pending (${selectedLang?.toUpperCase()})`"
      :required="true"
    />

    <!-- Slug & Icon Row -->
    <div class="grid grid-cols-2 gap-4">
      <div class="space-y-1.5">
        <FormField
          label="Slug"
          v-model="form.slug"
          placeholder="e.g. pending"
          :required="true"
          class="font-mono"
        />
      </div>

      
      <div class="space-y-1.5">
        <label class="text-sm font-semibold text-slate-900">Section Icon</label>
        <IconPicker 
          v-model="form.icon" 
          placeholder="Select icon" 
        />
      </div>
    </div>

    <!-- Sort Order & Status Row -->
    <div class="grid grid-cols-2 gap-4">

      <FormField
        label="Sort Order"
        type="number"
        min="0"
        step="1"
        v-model="form.sort_order"
        placeholder="0"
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