<script setup lang="ts">
import FormField from '@/components/form/FormField.vue'
import { ref } from 'vue'
import { useUploadStore } from '@/stores/upload'

const props = defineProps<{
  modelValue: {
    id: string
    status: number
    favicon: string
    logo: string
    brand_name: string
    slogan: string
  }
  referenceData?: any
  errors?: Record<string, string>
}>()

const emit = defineEmits(['update:modelValue', 'copy-reference'])

const handleCopy = () => {
  emit('copy-reference')
}

const uploadStore = useUploadStore()
const logoUploading = ref(false)
const faviconUploading = ref(false)
const logoError = ref('')
const faviconError = ref('')

// ✅ Local preview refs — updates instantly after upload
const logoPreview = ref(props.modelValue.logo || '')
const faviconPreview = ref(props.modelValue.favicon || '')

async function handleLogoUpload(event: Event) {
  const input = event.target as HTMLInputElement
  if (!input.files || input.files.length === 0) return

  const file = input.files[0]
  logoPreview.value = URL.createObjectURL(file)
  logoUploading.value = true
  logoError.value = ''

  try {
    const result = await uploadStore.uploadImage(file)
    console.log('upload result:', result) // ✅ Check this in console
    console.log('url:', result.url)       // ✅ Is this a full URL or relative?
    logoPreview.value = result.url
    emit('update:modelValue', { ...props.modelValue, logo: result.url })
  } catch (err: any) {
    logoPreview.value = props.modelValue.logo || ''
    logoError.value = uploadStore.error || err.message || 'Upload failed'
  } finally {
    logoUploading.value = false
    input.value = ''
  }
}

async function handleFaviconUpload(event: Event) {
  const input = event.target as HTMLInputElement
  if (!input.files || input.files.length === 0) return

  const file = input.files[0]

  // ✅ Show local blob preview immediately while uploading
  faviconPreview.value = URL.createObjectURL(file)
  faviconUploading.value = true
  faviconError.value = ''

  try {
    const result = await uploadStore.uploadImage(file)
    faviconPreview.value = result.url
    emit('update:modelValue', { ...props.modelValue, favicon: result.url })
  } catch (err: any) {
    faviconPreview.value = props.modelValue.favicon || ''
    faviconError.value = uploadStore.error || err.message || 'Upload failed'
  } finally {
    faviconUploading.value = false
    input.value = ''
  }
}

function clearLogo() {
  logoPreview.value = ''
  emit('update:modelValue', { ...props.modelValue, logo: '' })
}

function clearFavicon() {
  faviconPreview.value = ''
  emit('update:modelValue', { ...props.modelValue, favicon: '' })
}
</script>

<template>
  <div class="space-y-6 p-1">

    <!-- Header with Copy Action -->
    <div v-if="referenceData" class="flex items-center justify-between pb-2 border-b">
      <div class="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Content Editor</div>
      <button
        type="button"
        @click="handleCopy"
        class="text-[10px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 rounded-lg border border-blue-100 transition-all hover:bg-blue-100"
      >
        <span>📋 Copy from English</span>
      </button>
    </div>

    <div :class="['grid gap-8', referenceData ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1']">

      <!-- MAIN FORM -->
      <div class="space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">

          <!-- LEFT COLUMN -->
          <div class="space-y-4">

            <FormField
              label="Brand Name"
              v-model="props.modelValue.brand_name"
              placeholder="e.g. My Brand"
              :required="true"
              :error="errors?.brand_name"
            />

            <FormField
              label="Slogan"
              v-model="props.modelValue.slogan"
              placeholder="e.g. Your trusted laundry service"
              :error="errors?.slogan"
            />

            <div class="space-y-1.5">
              <label class="text-sm font-medium text-slate-700">
                Status <span class="text-red-500">*</span>
              </label>
              <select
                :value="props.modelValue.status"
                @change="$emit('update:modelValue', { ...props.modelValue, status: Number(($event.target as HTMLSelectElement).value) })"
                class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
              >
                <option :value="1">Active</option>
                <option :value="0">Inactive</option>
              </select>
              <p v-if="errors?.status" class="text-xs text-red-500 mt-1">{{ errors.status }}</p>
            </div>

          </div>

          <!-- RIGHT COLUMN -->
          <div class="space-y-4">

            <!-- Logo Upload + Preview -->
            <div class="space-y-2">
              <label class="text-sm font-medium text-slate-700">Logo</label>

              <div class="flex items-center gap-2">
                <label
                  class="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition"
                  :class="{ 'opacity-60 pointer-events-none': logoUploading }"
                >
                  <svg v-if="!logoUploading" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 12V4m0 0L8 8m4-4l4 4"/>
                  </svg>
                  <svg v-else class="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                  </svg>
                  <span>{{ logoUploading ? 'Uploading…' : 'Upload Logo' }}</span>
                  <input
                    type="file"
                    accept="image/*"
                    class="hidden"
                    @change="handleLogoUpload"
                    @click="logoError = ''"
                    :disabled="logoUploading"
                  />
                </label>

                <button
                  v-if="logoPreview"
                  type="button"
                  @click="clearLogo"
                  class="text-xs text-red-500 hover:text-red-700 px-2 py-1.5 rounded-lg hover:bg-red-50 transition"
                >
                  Remove
                </button>
              </div>

              <p v-if="logoError" class="text-xs text-red-500">{{ logoError }}</p>
              <p v-if="errors?.logo" class="text-xs text-red-500">{{ errors.logo }}</p>

              <!-- ✅ Use logoPreview instead of props.modelValue.logo -->
              <div
                v-if="logoPreview"
                class="rounded-lg border bg-slate-50 overflow-hidden aspect-video relative group"
              >
                <!-- uploading overlay -->
                <div
                  v-if="logoUploading"
                  class="absolute inset-0 bg-white/70 flex items-center justify-center z-10"
                >
                  <svg class="w-5 h-5 animate-spin text-blue-500" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                  </svg>
                </div>
                <img
                  :src="logoPreview"
                  alt="Logo Preview"
                  class="w-full h-full object-contain transition-transform group-hover:scale-105"
                />
              </div>
              <div
                v-else
                class="rounded-lg border border-dashed border-slate-300 aspect-video flex flex-col items-center justify-center text-slate-400 bg-slate-50/50 text-xs gap-1"
              >
                <svg class="w-6 h-6 text-slate-300" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3 21h18M3 10.5h18"/>
                </svg>
                No Logo Preview
              </div>
            </div>

            <!-- Favicon Upload + Preview -->
            <div class="space-y-2">
              <label class="text-sm font-medium text-slate-700">Favicon</label>

              <div class="flex items-center gap-2">
                <label
                  class="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition"
                  :class="{ 'opacity-60 pointer-events-none': faviconUploading }"
                >
                  <svg v-if="!faviconUploading" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 12V4m0 0L8 8m4-4l4 4"/>
                  </svg>
                  <svg v-else class="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                  </svg>
                  <span>{{ faviconUploading ? 'Uploading…' : 'Upload Favicon' }}</span>
                  <input
                    type="file"
                    accept="image/x-icon,image/png,image/svg+xml,image/*"
                    class="hidden"
                    @change="handleFaviconUpload"
                    @click="faviconError = ''"
                    :disabled="faviconUploading"
                  />
                </label>

                <button
                  v-if="faviconPreview"
                  type="button"
                  @click="clearFavicon"
                  class="text-xs text-red-500 hover:text-red-700 px-2 py-1.5 rounded-lg hover:bg-red-50 transition"
                >
                  Remove
                </button>
              </div>

              <p v-if="faviconError" class="text-xs text-red-500">{{ faviconError }}</p>
              <p v-if="errors?.favicon" class="text-xs text-red-500">{{ errors.favicon }}</p>

              <!-- ✅ Use faviconPreview instead of props.modelValue.favicon -->
              <div
                v-if="faviconPreview"
                class="flex items-center gap-3 p-3 rounded-lg border bg-slate-50 relative"
              >
                <div
                  v-if="faviconUploading"
                  class="absolute inset-0 bg-white/70 flex items-center justify-center z-10 rounded-lg"
                >
                  <svg class="w-4 h-4 animate-spin text-blue-500" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                  </svg>
                </div>
                <img
                  :src="faviconPreview"
                  alt="Favicon Preview"
                  class="w-8 h-8 object-contain rounded"
                />
                <span class="text-xs text-slate-500">Favicon preview</span>
              </div>
              <div
                v-else
                class="flex items-center gap-3 p-3 rounded-lg border border-dashed border-slate-300 bg-slate-50/50"
              >
                <div class="w-8 h-8 rounded bg-slate-200 flex items-center justify-center text-slate-400 text-[10px]">
                  ICO
                </div>
                <span class="text-xs text-slate-400">No Favicon Preview</span>
              </div>
            </div>

          </div>
        </div>
      </div>

      <!-- REFERENCE PANEL -->
      <div
        v-if="referenceData"
        class="space-y-4 bg-slate-50/80 p-5 rounded-2xl border border-dashed border-slate-200"
      >
        <div class="flex items-center justify-between mb-2">
          <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">English Reference (Read-only)</div>
          <div class="px-2 py-0.5 bg-slate-200 text-slate-600 rounded text-[9px] font-bold">ORIGINAL</div>
        </div>

        <div class="space-y-5">
          <div
            v-for="(val, key) in {
              'Brand Name': referenceData.brand_name,
              'Slogan': referenceData.slogan,
              'Status': referenceData.status === 1 ? 'Active' : 'Inactive',
            }"
            :key="key"
            class="space-y-1"
          >
            <div class="text-[10px] font-bold text-slate-400">{{ key }}</div>
            <div class="text-sm text-slate-600 bg-white p-3 rounded-xl border border-slate-100 leading-relaxed shadow-sm">
              {{ val || '(Empty)' }}
            </div>
          </div>

          <div class="space-y-1">
            <div class="text-[10px] font-bold text-slate-400">Logo</div>
            <div class="bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
              <img v-if="referenceData.logo" :src="referenceData.logo" alt="Reference Logo" class="h-10 w-auto object-contain" />
              <span v-else class="text-xs text-slate-400">(Empty)</span>
            </div>
          </div>

          <div class="space-y-1">
            <div class="text-[10px] font-bold text-slate-400">Favicon</div>
            <div class="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex items-center gap-2">
              <img v-if="referenceData.favicon" :src="referenceData.favicon" alt="Reference Favicon" class="w-6 h-6 object-contain" />
              <span v-else class="text-xs text-slate-400">(Empty)</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>