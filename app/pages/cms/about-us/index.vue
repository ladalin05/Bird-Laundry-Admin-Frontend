<script setup lang="ts">
import { ref, onMounted, h, watch, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-vue-next'
import GlobalTable from '@/components/ui/data-table/GlobalTable.vue'
import Shell from '@/components/layout/Shell.vue'
import CMSDialog from '@/components/cms/CMSDialog.vue'
import HeroForm from '@/components/cms/HeroForm.vue'
import StatusBadge from '@/components/ui/badge/StatusBadge.vue'
import { heroSchema } from '@/schemas/cms'

definePageMeta({
  layout: 'default'
})

const { t } = useI18n()
const api = useApi()
const router = useRouter()
const { success, error: toastError } = useToast()

const isLoading = ref(true)
const isSaving = ref(false)
const heroVersions = ref<any[]>([])

// Modal state
const isModalOpen = ref(false)
const selectedId = ref<string | null>(null)  // ← now UUID string
const selectedLang = ref('en')
const isCreating = computed(() => !selectedId.value)

const emptyHero = () => ({
  image_url: '',
  badge: '',
  title_main: '',
  title_highlight: '',
  subtitle: '',
  request_pickup_text: '',
  view_pricing_text: ''
})

const hero = ref(emptyHero())

// Validation errors
const errors = ref<Record<string, string>>({})

// Validate using shared heroSchema
const validateHero = (): boolean => {
  const result = heroSchema.safeParse(hero.value)
  if (!result.success) {
    const e: Record<string, string> = {}
    for (const issue of result.error.issues) {
      const key = String(issue.path[0] || '')
      if (key) e[key] = issue.message
    }
    errors.value = e
    return false
  }
  errors.value = {}
  return true
}

const columns = [
  {
    accessorKey: 'title_preview',
    header: 'Content Preview',
    cell: ({ row }: any) => {
      const en = row.original.translations.find((t: any) => t.lang_code === 'en')
      return h('div', { class: 'truncate max-w-[280px] font-medium' }, en?.title_main || 'Untitled Version')
    },
  },
  {
    accessorKey: 'localizations',
    header: 'Localizations',
    cell: ({ row }: any) => {
      const trans = row.original.translations || []
      const hasEn = trans.some((t: any) => t.lang_code === 'en' && t.title_main)
      const hasKm = trans.some((t: any) => t.lang_code === 'km' && t.title_main)
      
      return h('div', { class: 'flex items-center gap-1.5' }, [
        h('div', { 
          class: `px-1.5 py-0.5 rounded text-[8px] font-black border tracking-tighter ${hasEn ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-slate-50 text-slate-300 border-slate-100 opacity-40'}`
        }, 'EN'),
        h('div', { 
          class: `px-1.5 py-0.5 rounded text-[8px] font-black border tracking-tighter ${hasKm ? 'bg-purple-50 text-purple-600 border-purple-100' : 'bg-slate-50 text-slate-300 border-slate-100 opacity-40'}`
        }, 'KM')
      ])
    }
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }: any) => h(StatusBadge, { status: row.getValue('status') }),
  },
]

const fetchHeroList = async () => {
  isLoading.value = true
  try {
    const res = await api.get('/api/v1/cms/home/hero/versions') as any
    if (res.success) {
      heroVersions.value = res.data
    }
  } catch (err: any) {
    toastError('Failed to fetch Hero list', err.message)
  } finally {
    isLoading.value = false
  }
}

const handleCreate = () => {
  selectedId.value = null
  selectedLang.value = 'en'
  hero.value = emptyHero()
  errors.value = {}
  isModalOpen.value = true
}

const handleEdit = async (row: any, lang: string = 'en') => {
  selectedId.value = row.id   // ← UUID string
  selectedLang.value = lang
  errors.value = {}
  await refreshEditorData()
  isModalOpen.value = true
}

// Fetch the specific hero version's translation data for editing
const refreshEditorData = async () => {
  if (!selectedId.value) return
  
  isLoading.value = true
  try {
    const response = await api.get(`/api/v1/cms/home/hero/${selectedId.value}`, { lang: selectedLang.value }) as any
    if (response.success) {
      hero.value = {
        image_url: response.data.image_url || '',
        badge: response.data.badge || '',
        title_main: response.data.title_main || '',
        title_highlight: response.data.title_highlight || '',
        subtitle: response.data.subtitle || '',
        request_pickup_text: response.data.request_pickup_text || '',
        view_pricing_text: response.data.view_pricing_text || '',
      }
    }
  } catch (err: any) {
    toastError('Failed to fetch Hero data', err.message)
  } finally {
    isLoading.value = false
  }
}

// Watch for internal language switching
watch(selectedLang, async () => {
  if (isModalOpen.value && selectedId.value) {
    await refreshEditorData()
  }
})

// Clear errors when modal closes
watch(isModalOpen, (open) => {
  if (!open) errors.value = {}
})

const handleActivate = async (row: any) => {
  try {
    await api.put(`/api/v1/cms/home/hero/activate/${row.id}`)
    success('Activated', 'This hero version is now live!')
    fetchHeroList()
  } catch (err: any) {
    toastError('Activation Failed', err.message)
  }
}

const handleSave = async () => {
  if (!validateHero()) return

  isSaving.value = true
  try {
    await api.put('/api/v1/cms/home/hero', {
      id: selectedId.value,       // null = create new, string UUID = update
      langCode: selectedLang.value,
      ...hero.value
    })
    success('Success', isCreating.value 
      ? `New hero draft created [${selectedLang.value.toUpperCase()}]`
      : `Hero saved [${selectedLang.value.toUpperCase()}]`
    )
    isModalOpen.value = false
    fetchHeroList()
  } catch (err: any) {
    toastError('Save Failed', err.message)
  } finally {
    isSaving.value = false
  }
}

onMounted(fetchHeroList)
</script>

<template>
  <Shell>
    <div class="space-y-6">
      <!-- Content Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900">Hero Content Versions</h1>
          <p class="text-sm text-slate-500 mt-1">Prepare new content drafts and switch between live versions.</p>
        </div>
        <Button class="bg-primary hover:bg-primary/90 h-10 px-6 rounded-xl font-bold shadow-sm" @click="handleCreate">
          <Plus class="w-4 h-4 mr-2" />
          New Hero Version
        </Button>
      </div>

      <GlobalTable 
        :data="heroVersions" 
        :columns="columns" 
        :loading="isLoading"
        :on-edit="(row) => handleEdit(row, 'en')"
        :on-activate="handleActivate"
      />

      <!-- Localization Hub Dialog -->
      <CMSDialog
        v-model:open="isModalOpen"
        v-model:lang="selectedLang"
        :title="isCreating ? 'New Hero Version' : 'Edit Hero Version'"
        :mode="isCreating ? 'create' : 'edit'"
        :loading="isSaving"
        @save="handleSave"
      >
        <HeroForm v-model="hero" :errors="errors" />
      </CMSDialog>
    </div>
  </Shell>
</template>
