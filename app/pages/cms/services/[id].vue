<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Button } from '@/components/ui/button'
import { useApi } from '@/utils/api'
import { useToast } from '@/composables/useToast'
import { ChevronLeft, Save } from 'lucide-vue-next'
import Shell from '@/components/layout/Shell.vue'
import FormField from '@/components/form/FormField.vue'
import FormCard from '@/components/form/FormCard.vue'

definePageMeta({
  layout: 'default'
})

const { t } = useI18n()
const api = useApi()
const router = useRouter()
const route = useRoute()
const { success, error: toastError } = useToast()

const serviceId = route.params.id as string
const selectedLang = ref('en')
const isLoading = ref(true)
const isSaving = ref(false)

const service = ref({
  icon: '',
  sort_order: 0,
  title: '',
  description: ''
})

const fetchServiceData = async () => {
  isLoading.value = true
  try {
    // We get the specific service data by language
    const response = await api.public.get('/api/v1/cms/home', { lang: selectedLang.value }) as any
    if (response.success) {
      const found = response.data.services.find((s: any) => s.id.toString() === serviceId)
      if (found) {
        service.value = {
          icon: found.icon,
          sort_order: found.sort_order || 0,
          title: found.title,
          description: found.description
        }
      }
    }
  } catch (err: any) {
    toastError('Failed to fetch Service data', err.message)
  } finally {
    isLoading.value = false
  }
}

const handleSave = async () => {
  isSaving.value = true
  try {
    await api.put(`/api/v1/cms/home/services/${serviceId}`, {
      langCode: selectedLang.value,
      ...service.value
    })
    success('Success', `Service updated for ${selectedLang.value.toUpperCase()}`)
    // Keep on page or go back? Go back for better UX
    router.push('/cms/services')
  } catch (err: any) {
    toastError('Update Failed', err.message)
  } finally {
    isSaving.value = false
  }
}

onMounted(fetchServiceData)
watch(selectedLang, fetchServiceData)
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
            <h1 class="text-2xl font-bold tracking-tight text-slate-900">Edit Service</h1>
            <p class="text-sm text-slate-500">Update service details and localized content.</p>
          </div>
        </div>

        <!-- Language Selector -->
        <div class="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border">
          <Button 
            v-for="lang in ['en', 'km']" 
            :key="lang"
            size="sm"
            :variant="selectedLang === lang ? 'default' : 'ghost'"
            class="capitalize h-8 px-4 rounded-md text-xs font-bold"
            @click="selectedLang = lang"
          >
            {{ lang === 'en' ? 'English' : 'Khmer' }}
          </Button>
        </div>
      </div>

      <div v-if="isLoading" class="p-8 text-center text-muted-foreground italic">
        Loading Service Data...
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="md:col-span-2 space-y-6">
          <FormCard :title="`Service Details (${selectedLang.toUpperCase()})`">
            <div class="grid grid-cols-1 gap-4">
              <FormField 
                label="Service Title" 
                v-model="service.title" 
                placeholder="e.g. Wash & Fold" 
                required
              />
              <FormField 
                component-type="textarea"
                label="Service Description" 
                v-model="service.description" 
                placeholder="Describe what this service includes..." 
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
        </div>
      </div>
    </div>

    <!-- Fixed Footer -->
    <div class="fixed bottom-0 left-0 right-0 bg-white border-t p-4 flex justify-end gap-3 z-50 shadow-[0_-4px_10px_rgba(0,0,0,0.03)]">
      <Button variant="outline" class="min-w-[100px] rounded-lg" @click="router.back()">Cancel</Button>
      <Button class="min-w-[100px] rounded-lg" :loading="isSaving" @click="handleSave">
        <Save class="w-4 h-4 mr-2" />
        Save Changes
      </Button>
    </div>
  </Shell>
</template>
