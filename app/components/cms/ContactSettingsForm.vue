<script setup lang="ts">
import { MapPin } from 'lucide-vue-next'
import FormField from '@/components/form/FormField.vue'

const props = defineProps<{
  modelValue: {
    address_text: string
    latitude: string | number
    longitude: string | number
    email: string
    phone: string
    status: number
    fb_url: string
    ig_url: string
    tw_url: string
    telegram_url: string
    whatsapp_url: string
    messenger_url: string
  }
  referenceData?: any
  errors?: Record<string, string>
}>()

const emit = defineEmits(['update:modelValue', 'copy-reference'])

const updateField = (key: string, value: any) => {
  emit('update:modelValue', {
    ...props.modelValue,
    [key]: value
  })
}

const handleCopy = () => {
  emit('copy-reference')
}
</script>

<template>
  <div class="space-y-6 p-1">

    <!-- Header -->
    <div v-if="referenceData" class="flex items-center justify-between pb-2 border-b">
      <div class="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
        Content Editor
      </div>

      <button
        type="button"
        @click="handleCopy"
        class="text-[10px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 rounded-lg border border-blue-100 transition-all hover:bg-blue-100"
      >
        <span>📋 Copy from English</span>
      </button>
    </div>

    <div :class="['grid gap-8', referenceData ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1']">

      <!-- FORM -->
      <div class="space-y-6">

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">

          <!-- LEFT -->
          <div class="space-y-4">

            <!-- Address -->
            <div class="space-y-1.5">
              <label class="flex items-center gap-2 text-sm font-medium text-slate-700">
                <MapPin class="w-4 h-4 text-slate-400" />
                Address
              </label>

              <textarea
                :value="props.modelValue.address_text"
                @input="updateField('address_text', ($event.target as HTMLTextAreaElement).value)"
                placeholder="Enter full address..."
                rows="3"
                class="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
              />

              <p v-if="errors?.address_text" class="text-xs text-red-500 mt-1">
                {{ errors.address_text }}
              </p>
            </div>

            <!-- Coordinates -->
            <div class="space-y-1.5">
              <label class="flex items-center gap-2 text-sm font-medium text-slate-700">
                <MapPin class="w-4 h-4 text-slate-400" />
                Coordinates
              </label>

              <div class="grid grid-cols-2 gap-3">

                <!-- Latitude -->
                <div class="space-y-1">
                  <label class="text-xs text-slate-500">Latitude</label>

                  <input
                    type="number"
                    step="any"
                    :value="props.modelValue.latitude"
                    @input="updateField('latitude', ($event.target as HTMLInputElement).value)"
                    placeholder="e.g. 11.5564"
                    class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                  />

                  <p v-if="errors?.latitude" class="text-xs text-red-500">
                    {{ errors.latitude }}
                  </p>
                </div>

                <!-- Longitude -->
                <div class="space-y-1">
                  <label class="text-xs text-slate-500">Longitude</label>

                  <input
                    type="number"
                    step="any"
                    :value="props.modelValue.longitude"
                    @input="updateField('longitude', ($event.target as HTMLInputElement).value)"
                    placeholder="e.g. 104.9282"
                    class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                  />

                  <p v-if="errors?.longitude" class="text-xs text-red-500">
                    {{ errors.longitude }}
                  </p>
                </div>

              </div>
            </div>

            <!-- Status -->
            <div class="space-y-1.5">
              <label class="text-sm font-medium text-slate-700">
                Status <span class="text-red-500">*</span>
              </label>

              <select
                :value="props.modelValue.status"
                @change="updateField('status', Number(($event.target as HTMLSelectElement).value))"
                class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
              >
                <option :value="1">Active</option>
                <option :value="0">Inactive</option>
              </select>

              <p v-if="errors?.status" class="text-xs text-red-500 mt-1">
                {{ errors.status }}
              </p>
            </div>

          </div>

          <!-- RIGHT -->
          <div class="space-y-4">

            <FormField
              label="Email"
              type="email"
              :modelValue="props.modelValue.email"
              @update:modelValue="updateField('email', $event)"
              placeholder="contact@example.com"
              :error="errors?.email"
            />

            <FormField
              label="Phone"
              type="tel"
              :modelValue="props.modelValue.phone"
              @update:modelValue="updateField('phone', $event)"
              placeholder="+855 12 345 678"
              :error="errors?.phone"
            />

            <FormField
              label="Facebook URL"
              :modelValue="props.modelValue.fb_url"
              @update:modelValue="updateField('fb_url', $event)"
              placeholder="https://facebook.com/yourpage"
              :error="errors?.fb_url"
            />

            <FormField
              label="Instagram URL"
              :modelValue="props.modelValue.ig_url"
              @update:modelValue="updateField('ig_url', $event)"
              placeholder="https://instagram.com/yourhandle"
              :error="errors?.ig_url"
            />

            <FormField
              label="Twitter / X URL"
              :modelValue="props.modelValue.tw_url"
              @update:modelValue="updateField('tw_url', $event)"
              placeholder="https://twitter.com/yourhandle"
              :error="errors?.tw_url"
            />

            <FormField
              label="Telegram URL"
              :modelValue="props.modelValue.telegram_url"
              @update:modelValue="updateField('telegram_url', $event)"
              placeholder="https://t.me/yourusername"
              :error="errors?.telegram_url"
            />

            <FormField
              label="WhatsApp URL"
              :modelValue="props.modelValue.whatsapp_url"
              @update:modelValue="updateField('whatsapp_url', $event)"
              placeholder="https://wa.me/855XXXXXXXXX"
              :error="errors?.whatsapp_url"
            />

            <FormField
              label="Messenger URL"
              :modelValue="props.modelValue.messenger_url"
              @update:modelValue="updateField('messenger_url', $event)"
              placeholder="https://m.me/yourpage"
              :error="errors?.messenger_url"
            />

          </div>

        </div>
      </div>
    </div>
  </div>
</template>