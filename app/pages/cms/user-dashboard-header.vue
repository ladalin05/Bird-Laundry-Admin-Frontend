<script setup lang="ts">
import { ref, onMounted, h, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useApi } from '@/utils/api'
import { useToast } from '@/composables/useToast'
import { Plus } from 'lucide-vue-next'
import Shell from '@/components/layout/Shell.vue'
import CMSDialog from '@/components/cms/CMSDialog.vue'
import UserDashboardHeaderForm from '@/components/cms/UserDashboardHeaderForm.vue'
import GlobalTable from '@/components/ui/data-table/GlobalTable.vue'
import StatusBadge from '@/components/ui/badge/StatusBadge.vue'
import LucideIcon from '@/components/ui/LucideIcon.vue'
import { Button } from '@/components/ui/button'

definePageMeta({
  layout: 'default'
})

const api = useApi()
const router = useRouter()
const { success, error: toastError } = useToast()

const isLoading = ref(true)
const isSaving = ref(false)
const isModalOpen = ref(false)
const selectedId = ref<string | null>(null)
const selectedLang = ref('en')
const versions = ref<any[]>([])

const emptyForm = () => ({
  icon: '',
  title_part1: '',
  title_part2: '',
  subtitle: '',
})

const form = ref(emptyForm())

/* ---------------- FETCH VERSIONS ---------------- */
const fetchVersions = async () => {
  isLoading.value = true
  try {
    const res = await api.get('/api/v1/cms/home/user-dashboard-header/versions') as any
    if (res.success) {
      versions.value = res.data
    }
  } catch (err: any) {
    toastError('Failed to load Versions', err.message)
  } finally {
    isLoading.value = false
  }
}

/* ---------------- CREATE ---------------- */
const handleCreate = () => {
  selectedId.value = null
  selectedLang.value = 'en'
  form.value = emptyForm()
  isModalOpen.value = true
}

/* ---------------- EDIT ---------------- */
const handleEdit = async (row: any, lang: string = 'en') => {
  selectedId.value = row.id
  selectedLang.value = lang

  try {
    isLoading.value = true

    const res = await api.get(
      `/api/v1/cms/home/user-dashboard-header/${row.id}`,
      { lang }
    ) as any

    if (res.success) {
      form.value = {
        icon: res.data.icon || '',
        title_part1: res.data.title_part1 || '',
        title_part2: res.data.title_part2 || '',
        subtitle: res.data.subtitle || '',
      }

      isModalOpen.value = true
    }

  } catch (err: any) {
    toastError('Load Failed', err.message)
  } finally {
    isLoading.value = false
  }
}

/* ---------------- ACTIVATE VERSION ---------------- */
const handleActivate = async (row: any) => {
  try {
    await api.put(
      `/api/v1/cms/home/user-dashboard-header/activate/${row.id}`
    )

    success('Activated', 'User dashboard header version is now live')
    fetchVersions()

  } catch (err: any) {
    toastError('Activation Failed', err.message)
  }
}

/* ---------------- SAVE ---------------- */
const handleSave = async () => {
  isSaving.value = true

  try {

    await api.put('/api/v1/cms/home/user-dashboard-header', {
      id: selectedId.value,
      langCode: selectedLang.value,
      ...form.value
    })

    success(
      'Success',
      selectedId.value ? 'Version updated' : 'Version created'
    )

    isModalOpen.value = false
    fetchVersions()

  } catch (err: any) {
    toastError('Save Failed', err.message)
  } finally {
    isSaving.value = false
  }
}

/* ---------------- LANGUAGE SWITCH ---------------- */
watch(selectedLang, async () => {

  if (isModalOpen.value && selectedId.value) {

    const res = await api.get(
      `/api/v1/cms/home/user-dashboard-header/${selectedId.value}`,
      { lang: selectedLang.value }
    ) as any

    if (res.success) {
      form.value = {
        icon: res.data.icon || '',
        title_part1: res.data.title_part1 || '',
        title_part2: res.data.title_part2 || '',
        subtitle: res.data.subtitle || '',
      }
    }
  }
})

/* ---------------- TABLE COLUMNS ---------------- */
const columns = [
  {
    accessorKey: 'icon',
    header: 'Icon',
    cell: ({ row }: any) =>
      h(
        'div',
        { class: 'flex items-center justify-center' },
        h(LucideIcon, {
          name: row.getValue('icon') || 'LayoutTemplate',
          class: 'w-4 h-4 text-primary'
        })
      )
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }: any) =>
      h(StatusBadge, { status: row.getValue('status') })
  },
  {
    accessorKey: 'created_at',
    header: 'Created At',
    cell: ({ row }: any) =>
      new Date(row.getValue('created_at')).toLocaleDateString()
  }
]

onMounted(fetchVersions)
</script>

<template>
  <Shell>
    <div class="space-y-6">
      
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900">
            User Dashboard Header Versions
          </h1>
          <p class="text-sm text-slate-500 mt-1">
            Manage multiple versions of the user dashboard header and activate one.
          </p>
        </div>

        <Button
          class="bg-primary hover:bg-primary/90 h-10 px-6 rounded-xl font-bold shadow-sm"
          @click="handleCreate"
        >
          <Plus class="w-4 h-4 mr-2" />
          New Version
        </Button>
      </div>

      <GlobalTable
        :columns="columns"
        :data="versions"
        :loading="isLoading"
        :on-edit="(row) => handleEdit(row, 'en')"
        :on-activate="handleActivate"
      />

      <CMSDialog
        v-model:open="isModalOpen"
        v-model:lang="selectedLang"
        :title="selectedId ? 'Edit Version' : 'Create Version'"
        :mode="selectedId ? 'edit' : 'create'"
        :loading="isSaving"
        @save="handleSave"
      >
        <UserDashboardHeaderForm
          v-model="form"
          :selected-lang="selectedLang"
        />
      </CMSDialog>

    </div>
  </Shell>
</template>