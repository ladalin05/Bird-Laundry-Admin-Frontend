<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Button } from '@/components/ui/button'
import { useApi } from '@/utils/api'
import { useToast } from '@/composables/useToast'
import { ChevronLeft, Save, Plus } from 'lucide-vue-next'
import Shell from '@/components/layout/Shell.vue'
import FormField from '@/components/form/FormField.vue'
import FormCard from '@/components/form/FormCard.vue'

definePageMeta({
  layout: 'default'
})

const { t } = useI18n()
const api = useApi()
const router = useRouter()
const { success, error: toastError } = useToast()

const isSaving = ref(false)
const service = ref({
  icon: 'ConciergeBell',
  sort_order: 1,
  title: '',
  description: '',
  langCode: 'en' // Default language for creation
})

const handleSave = async () => {
  if (!service.value.title) {
    toastError('Validation Error', 'Service title is required')
    return
  }

  isSaving.value = true
  try {
    await api.post('/api/v1/cms/home/services', service.value)
    success('Success', 'New service created successfully')
    router.push('/cms/services')
  } catch (err: any) {
    toastError('Creation Failed', err.message)
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <Shell>
    <div class="max-w-5xl mx-auto space-y-6 mb-20">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-4">
          <Button variant="ghost" size="icon" class="rounded-full" @click="router.back()">
            <ChevronLeft class="h-6 w-6" />
          </Button>
          <div>
            <h1 class="text-2xl font-bold tracking-tight text-slate-900">New Service</h1>
            <p class="text-sm text-slate-500">Add a new service card to the homepage.</p>
          </div>
        </div>

        <!-- Initial Language Info -->
        <div class="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg border border-blue-100 text-xs font-bold uppercase tracking-wider">
          Creating English Version
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="md:col-span-2 space-y-6">
          <FormCard title="Service Content">
            <div class="grid grid-cols-1 gap-4">
              <FormField 
                label="Service Title" 
                v-model="service.title" 
                placeholder="e.g. Dry Cleaning" 
                required
              />
              <FormField 
                component-type="textarea"
                label="Service Description" 
                v-model="service.description" 
                placeholder="Briefly describe the service..." 
                :rows="4"
              />
            </div>
          </FormCard>
        </div>

        <div class="space-y-6">
          <FormCard title="Configuration">
            <div class="space-y-4">
              <FormField 
                label="Icon Name (Lucide)" 
                v-model="service.icon" 
                placeholder="e.g. ConciergeBell" 
              />
              <FormField 
                type="number"
                label="Sort Order" 
                v-model="service.sort_order" 
              />
            </div>
          </FormCard>

          <div class="p-4 bg-slate-50 rounded-lg border border-dashed border-slate-300 text-xs text-slate-500 italic">
            Note: You can add other language translations after creating the service by editing it from the list.
          </div>
        </div>
      </div>
    </div>

    <!-- Fixed Footer -->
    <div class="fixed bottom-0 left-0 right-0 bg-white border-t p-4 flex justify-end gap-3 z-50 shadow-[0_-4px_10px_rgba(0,0,0,0.03)]">
      <Button variant="outline" class="min-w-[100px] rounded-lg" @click="router.back()">Cancel</Button>
      <Button class="min-w-[100px] rounded-lg bg-primary hover:bg-primary/90" :loading="isSaving" @click="handleSave">
        <Plus class="w-4 h-4 mr-2" />
        Create Service
      </Button>
    </div>
  </Shell>
</template>
