<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useVModel } from '@vueuse/core'
import { useApi } from '@/utils/api'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import FormField from '@/components/form/FormField.vue'
import { MapPin, X } from 'lucide-vue-next'

// ============================================================
// INTERFACE
// ============================================================
interface DriverFormData {
  id?: string
  fullname: string
  phone: string
  email: string
  password: string
  vehicle_info: string
  status: number
  zone_ids: string[]
}

// ============================================================
// PROPS & EMIT
// ============================================================
const props = defineProps<{
  modelValue: DriverFormData
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: DriverFormData): void
}>()

const form = useVModel(props, 'modelValue', emit, { deep: true })

// ============================================================
// COMPUTED
// ============================================================
const isEdit = computed(() => !!form.value.id)

// ============================================================
// ZONES
// ============================================================
const api = useApi()
const allZones = ref<{ id: string; zone_name: string; city: string }[]>([])
const zonesLoading = ref(false)

const fetchZones = async () => {
  zonesLoading.value = true
  try {
    const res = await api.get('/api/v1/operation/zones') as any
    if (res.success) {
      allZones.value = res.data.filter((z: any) => z.status === 1)
    }
  } catch {} finally {
    zonesLoading.value = false
  }
}

const selectedZones = computed(() =>
  allZones.value.filter(z => form.value.zone_ids.includes(z.id))
)

const unselectedZones = computed(() =>
  allZones.value.filter(z => !form.value.zone_ids.includes(z.id))
)

const addZone = (id: string) => {
  if (id && !form.value.zone_ids.includes(id)) {
    form.value.zone_ids = [...form.value.zone_ids, id]
  }
}

const removeZone = (id: string) => {
  form.value.zone_ids = form.value.zone_ids.filter(z => z !== id)
}

// ============================================================
// LIFECYCLE
// ============================================================
onMounted(fetchZones)
</script>

<template>
  <div class="space-y-4 p-1">

    <!-- Full Name -->
    <FormField
      label="Full Name"
      v-model="form.fullname"
      placeholder="e.g. Sok Dara"
      :required="true"
    />

    <!-- Phone -->
    <FormField
      label="Phone"
      v-model="form.phone"
      placeholder="e.g. 012345678"
    />

    <!-- Email -->
    <FormField
      label="Email"
      type="email"
      v-model="form.email"
      placeholder="e.g. driver@email.com"
      :required="true"
    />

    <!-- Password -->
    <FormField
      label="Password"
      type="password"
      v-model="form.password"
      placeholder="Enter password"
      :required="!isEdit"
      :description="isEdit ? 'Leave blank to keep current password' : ''"
    />

    <!-- Vehicle Info -->
    <FormField
      label="Vehicle Info"
      v-model="form.vehicle_info"
      placeholder="e.g. Honda Dream, Plate 1AB-2345"
    />

    <!-- Assigned Zones -->
    <div class="space-y-1.5">
      <Label class="text-xs font-semibold text-slate-600 uppercase tracking-wider">
        Assigned Zones
      </Label>

      <!-- Dropdown to pick zones -->
      <Select
        model-value=""
        @update:model-value="addZone($event)"
      >
        <SelectTrigger class="h-10 rounded-xl border-slate-200 bg-slate-50 focus:bg-white transition-colors">
          <div class="flex items-center gap-2 text-slate-400">
            <MapPin class="w-3.5 h-3.5" />
            <span class="text-sm">
              {{ zonesLoading
                  ? 'Loading zones...'
                  : unselectedZones.length
                    ? 'Add a zone...'
                    : 'All zones assigned' }}
            </span>
          </div>
        </SelectTrigger>
        <SelectContent>
          <template v-if="unselectedZones.length">
            <SelectItem
              v-for="zone in unselectedZones"
              :key="zone.id"
              :value="zone.id"
            >
              <div class="flex flex-col gap-0.5">
                <span class="font-medium text-slate-800 text-sm">{{ zone.zone_name }}</span>
                <span class="text-[11px] text-slate-400">{{ zone.city }}</span>
              </div>
            </SelectItem>
          </template>
          <div
            v-else
            class="px-3 py-2 text-xs text-slate-400 italic text-center"
          >
            No more zones available
          </div>
        </SelectContent>
      </Select>

      <!-- Selected zone pills -->
      <div v-if="selectedZones.length" class="flex flex-wrap gap-2 pt-1">
        <div
          v-for="zone in selectedZones"
          :key="zone.id"
          class="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-100 text-blue-700 text-xs font-medium"
        >
          <MapPin class="w-3 h-3 text-blue-400 shrink-0" />
          <span>{{ zone.zone_name }}</span>
          <span class="text-blue-300 text-[10px]">{{ zone.city }}</span>
          <button
            type="button"
            class="ml-0.5 text-blue-300 hover:text-blue-600 transition-colors"
            @click="removeZone(zone.id)"
          >
            <X class="w-3 h-3" />
          </button>
        </div>
      </div>

      <p v-else class="text-[11px] text-slate-400 italic pt-0.5">
        No zones assigned yet
      </p>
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