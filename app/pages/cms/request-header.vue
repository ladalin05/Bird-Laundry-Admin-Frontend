<script setup lang="ts">
import { ref, onMounted, h, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useApi } from '@/utils/api'
import { useToast } from '@/composables/useToast'
import { Plus } from 'lucide-vue-next'
import Shell from '@/components/layout/Shell.vue'
import CMSDialog from '@/components/cms/CMSDialog.vue'
import RequestHeaderForm from '@/components/cms/RequestHeaderForm.vue'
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
  badge: '',
  title_part1: '',
  title_part2: '',
  subtitle: '',
})

const form = ref(emptyForm())

/* ---------------- FETCH VERSIONS ---------------- */
const fetchVersions = async () => {
  isLoading.value = true
  try {
    const res = await api.get('/api/v1/cms/home/request-header/versions') as any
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
      `/api/v1/cms/home/request-header/${row.id}`,
      { lang }
    ) as any

    if (res.success) {
      form.value = {
        icon: res.data.icon || '',
        badge: res.data.badge || '',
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
      `/api/v1/cms/home/request-header/activate/${row.id}`
    )

    success('Activated', 'Request header version is now live')

    fetchVersions()

  } catch (err: any) {
    toastError('Activation Failed', err.message)
  }
}

/* ---------------- SAVE ---------------- */
const handleSave = async () => {
  isSaving.value = true

  try {

    await api.put('/api/v1/cms/home/request-header', {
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
      `/api/v1/cms/home/request-header/${selectedId.value}`,
      { lang: selectedLang.value }
    ) as any

    if (res.success) {
      form.value = {
        icon: res.data.icon || '',
        badge: res.data.badge || '',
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
        [
          h(
            'div',
            {
              class:
                'p-2 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center'
            },
            h(LucideIcon, {
              name: row.getValue('icon') || 'LayoutTemplate',
              class: 'w-4 h-4 text-primary'
            })
          )
        ]
      )
  },
  {
    accessorKey: 'badge',
    header: 'Badge (Preview)',
    cell: ({ row }: any) => {
      const en = row.original.translations.find(
        (t: any) => t.lang_code === 'en'
      )

      return h('div', {}, [
        h(
          'div',
          { class: 'font-bold text-slate-900' },
          en?.badge || 'No Badge'
        ),
        h(
          'div',
          {
            class:
              'text-[10px] text-slate-400 uppercase tracking-tighter'
          },
          'English Base'
        )
      ])
    }
  },
  {
    accessorKey: 'localizations',
    header: 'Localizations',
    cell: ({ row }: any) => {
      const trans = row.original.translations || []

      const hasEn = trans.some(
        (t: any) => t.lang_code === 'en' && t.badge
      )

      const hasKm = trans.some(
        (t: any) => t.lang_code === 'km' && t.badge
      )

      return h(
        'div',
        { class: 'flex items-center gap-1.5' },
        [
          h(
            'div',
            {
              class: `px-1.5 py-0.5 rounded text-[8px] font-black border tracking-tighter ${
                hasEn
                  ? 'bg-blue-50 text-blue-600 border-blue-100'
                  : 'bg-slate-50 text-slate-300 border-slate-100 opacity-40'
              }`
            },
            'EN'
          ),
          h(
            'div',
            {
              class: `px-1.5 py-0.5 rounded text-[8px] font-black border tracking-tighter ${
                hasKm
                  ? 'bg-purple-50 text-purple-600 border-purple-100'
                  : 'bg-slate-50 text-slate-300 border-slate-100 opacity-40'
              }`
            },
            'KM'
          )
        ]
      )
    }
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
      
      <!-- HEADER -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900">
            Request Header Versions
          </h1>
          <p class="text-sm text-slate-500 mt-1">
            Manage multiple versions of the request section header and activate one on the website.
          </p>
        </div>

        <Button
          class="bg-primary hover:bg-primary/90 h-10 px-6 rounded-xl font-bold shadow-sm"
          @click="handleCreate"
        >
          <Plus class="w-4 h-4 mr-2" />
          New Request Header Version
        </Button>
      </div>

      <!-- TABLE -->
      <GlobalTable
        :columns="columns"
        :data="versions"
        :loading="isLoading"
        :on-edit="(row) => handleEdit(row, 'en')"
        :on-activate="handleActivate"
      />

      <!-- DIALOG -->
      <CMSDialog
        v-model:open="isModalOpen"
        v-model:lang="selectedLang"
        :title="selectedId ? 'Edit Request Header Version' : 'Create Request Header Version'"
        :mode="selectedId ? 'edit' : 'create'"
        :loading="isSaving"
        @save="handleSave"
      >
        <RequestHeaderForm
          v-model="form"
          :selected-lang="selectedLang"
        />
      </CMSDialog>

    </div>
  </Shell>
</template>