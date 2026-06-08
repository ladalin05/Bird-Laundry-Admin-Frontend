<script setup lang="ts">
import { ref, onMounted, h, computed } from 'vue'
import { useApi } from '@/utils/api'
import { useToast } from '@/composables/useToast'
import { Plus, LayoutTemplate, Trash2, Languages } from 'lucide-vue-next'
import Shell from '@/components/layout/Shell.vue'
import CMSDialog from '@/components/cms/CMSDialog.vue'
import HowItWorksStepForm from '@/components/cms/HowItWorksStepForm.vue'
import GlobalTable from '@/components/ui/data-table/GlobalTable.vue'
import LucideIcon from '@/components/ui/LucideIcon.vue'
import { Button } from '@/components/ui/button'

definePageMeta({
  layout: 'default'
})

const api = useApi()
const { success, error: toastError } = useToast()

const isLoading = ref(true)
const isSaving = ref(false)
const isModalOpen = ref(false)
const selectedId = ref<string | null>(null)
const selectedLang = ref('en')
const steps = ref<any[]>([])

const emptyForm = () => ({
  icon: 'ShoppingCart',
  sort_order: 0,
  title: '',
  description: '',
})

const form = ref(emptyForm())

const fetchSteps = async () => {
  isLoading.value = true
  try {
    const res = await api.get('/api/v1/cms/home/how-it-works-steps') as any
    if (res.success) {
      steps.value = res.data
    }
  } catch (err: any) {
    toastError('Failed to load Steps', err.message)
  } finally {
    isLoading.value = false
  }
}

const handleCreate = () => {
  selectedId.value = null
  selectedLang.value = 'en'
  form.value = emptyForm()
  isModalOpen.value = true
}

const handleEdit = async (row: any, lang: string = 'en') => {
  selectedId.value = row.id
  selectedLang.value = lang
  form.value = {
    icon: row.icon || 'ShoppingCart',
    sort_order: row.sort_order || 0,
    title: row.title || '',
    description: row.description || '',
  }
  
  if (lang !== 'en') {
    // If we need to fetch specific translation, though getHowItWorksSteps usually returns for current lang
    // For now, assuming the table data has what we need or we can fetch by ID if needed.
    // Given the pattern in service-header, we might need to fetch by ID to be safe for translations.
  }
  isModalOpen.value = true
}

const handleDelete = async (row: any) => {
  if (!confirm('Are you sure you want to delete this step?')) return
  try {
    await api.delete(`/api/v1/cms/home/how-it-works-steps/${row.id}`)
    success('Deleted', 'Step has been removed')
    fetchSteps()
  } catch (err: any) {
    toastError('Delete Failed', err.message)
  }
}

const handleSave = async () => {
  isSaving.value = true
  try {
    if (selectedId.value) {
      await api.put(`/api/v1/cms/home/how-it-works-steps/${selectedId.value}`, {
        langCode: selectedLang.value,
        ...form.value
      })
    } else {
      await api.post('/api/v1/cms/home/how-it-works-steps', {
        langCode: selectedLang.value,
        ...form.value
      })
    }
    success('Success', selectedId.value ? 'Step updated' : 'Step created')
    isModalOpen.value = false
    fetchSteps()
  } catch (err: any) {
    toastError('Save Failed', err.message)
  } finally {
    isSaving.value = false
  }
}

const columns = [
  {
    accessorKey: 'icon',
    header: 'Icon',
    cell: ({ row }: any) => h('div', { class: 'flex items-center justify-center' }, [
      h('div', { class: 'p-2 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center' }, 
        h(LucideIcon, { name: row.getValue('icon') || 'HelpCircle', class: 'w-4 h-4 text-primary' })
      )
    ])
  },
  {
    accessorKey: 'title',
    header: 'Title',
    cell: ({ row }: any) => h('div', { class: 'font-bold text-slate-900' }, row.getValue('title'))
  },
  {
    accessorKey: 'description',
    header: 'Description',
    cell: ({ row }: any) => h('div', { class: 'text-[11px] text-slate-500 max-w-[400px] truncate' }, row.original.description)
  },
  {
    accessorKey: 'sort_order',
    header: 'Order',
    cell: ({ row }: any) => h('div', { class: 'font-mono text-xs' }, `#${row.getValue('sort_order')}`)
  }
]

onMounted(fetchSteps)
</script>

<template>
  <Shell>
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900">How It Works Steps</h1>
          <p class="text-sm text-slate-500 mt-1">Manage the individual steps that explain your laundry process.</p>
        </div>
        <Button
          class="bg-primary hover:bg-primary/90 h-10 px-6 rounded-xl font-bold shadow-sm"
          @click="handleCreate"
        >
          <Plus class="w-4 h-4 mr-2" />
          Add New Step
        </Button>
      </div>

      <!-- Steps List -->
      <GlobalTable
        :columns="columns"
        :data="steps"
        :loading="isLoading"
        :on-edit="(row) => handleEdit(row, 'en')"
        :on-delete="handleDelete"
      />

      <!-- CMS Dialog -->
      <CMSDialog
        v-model:open="isModalOpen"
        v-model:lang="selectedLang"
        :title="selectedId ? 'Edit Step' : 'Create Step'"
        :mode="selectedId ? 'edit' : 'create'"
        :loading="isSaving"
        @save="handleSave"
      >
        <HowItWorksStepForm v-model="form" :selected-lang="selectedLang" />
      </CMSDialog>
    </div>
  </Shell>
</template>
