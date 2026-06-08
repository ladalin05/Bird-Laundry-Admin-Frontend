<script setup lang="ts">
import { ref, onMounted } from 'vue'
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

// The "id" here is the language code passed from the listing
const langCode = route.params.id as string
const isLoading = ref(true)
const isSaving = ref(false)

const hero = ref({
  image_url: '',
  badge: '',
  title_main: '',
  title_highlight: '',
  subtitle: '',
  request_pickup_text: '',
  view_pricing_text: ''
})

const fetchHeroData = async () => {
  isLoading.value = true
  try {
    const response = await api.public.get('/api/v1/cms/home', { lang: langCode }) as any
    if (response.success) {
      hero.value = response.data.hero
    }
  } catch (err: any) {
    toastError('Failed to fetch Hero data', err.message)
  } finally {
    isLoading.value = false
  }
}

const handleSave = async () => {
  isSaving.value = true
  try {
    await api.put('/api/v1/cms/home/hero', {
      langCode: langCode,
      ...hero.value
    })
    success('Success', `Hero section updated for ${langCode.toUpperCase()}`)
    router.push('/cms/hero')
  } catch (err: any) {
    toastError('Update Failed', err.message)
  } finally {
    isSaving.value = false
  }
}

onMounted(fetchHeroData)
</script>

<template>
  <Shell>
      <!-- billflow style header with back button -->
      <div class="flex items-center gap-4">
        <Button variant="ghost" size="icon" class="rounded-full" @click="router.back()">
          <ChevronLeft class="h-6 w-6" />
        </Button>
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900 capitalize">Edit Hero [{{ langCode }}]</h1>
          <p class="text-sm text-slate-500">Modify the content architecture for the home page hero section.</p>
        </div>
      </div>

      <div v-if="isLoading" class="p-8 text-center text-muted-foreground">
        Loading Hero Contents...
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Main Form Content -->
        <div class="md:col-span-2 space-y-6">
          <FormCard title="Hero Text Messaging">
            <div class="grid grid-cols-1 gap-4">
              <FormField 
                label="Badge Text" 
                v-model="hero.badge" 
                placeholder="e.g. #1 Laundry in Cambodia" 
              />
              <FormField 
                label="Main Title" 
                v-model="hero.title_main" 
                placeholder="Laundry, picked up and" 
              />
              <FormField 
                label="Title Highlight" 
                v-model="hero.title_highlight" 
                placeholder="delivered to your door" 
              />
              <FormField 
                component-type="textarea"
                label="Subtitle / Description" 
                v-model="hero.subtitle" 
                placeholder="Brief brand story or value proposition" 
                :rows="4"
              />
            </div>
          </FormCard>

          <FormCard title="Call to Action Buttons">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField 
                label="Primary Button Text" 
                v-model="hero.request_pickup_text" 
                placeholder="e.g. Request Pickup" 
              />
              <FormField 
                label="Secondary Button Text" 
                v-model="hero.view_pricing_text" 
                placeholder="e.g. View Pricing" 
              />
            </div>
          </FormCard>
        </div>

        <!-- Sidebar Info/Image Content -->
        <div class="space-y-6">
          <FormCard title="Hero Visuals">
            <div class="space-y-4">
              <FormField 
                label="Hero Image URL" 
                v-model="hero.image_url" 
                placeholder="https://example.com/hero.png" 
              />
              <div v-if="hero.image_url" class="rounded-lg border bg-slate-50 overflow-hidden aspect-video flex items-center justify-center">
                <img :src="hero.image_url" alt="Preview" class="max-h-full object-contain" />
              </div>
              <div v-else class="rounded-lg border border-dashed aspect-video flex items-center justify-center text-slate-400 text-xs text-center p-4">
                No Preview Available
              </div>
            </div>
          </FormCard>
        </div>
      </div>

    <!-- Fixed footer for actions (BillFlow Style) -->
    <div class="fixed bottom-0 left-0 right-0 bg-white border-t p-4 flex justify-end gap-3 z-50">
      <Button variant="outline" class="min-w-[100px]" @click="router.back()">Cancel</Button>
      <Button class="min-w-[100px]" :loading="isSaving" @click="handleSave">
        <Save class="w-4 h-4 mr-2" />
        Save Changes
      </Button>
    </div>
  </Shell>
</template>
