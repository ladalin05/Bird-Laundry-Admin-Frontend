<script setup lang="ts">
  // ============================================================
  // IMPORTS
  // ============================================================
  import { ref, onMounted, h, watch } from 'vue'
  import { useRouter } from 'vue-router'
  import { useI18n } from 'vue-i18n'
  import { useApi } from '@/utils/api'
  import { useToast } from '@/composables/useToast'
  import { Plus } from 'lucide-vue-next'
  import GlobalTable from '@/components/ui/data-table/GlobalTable.vue'
  import Shell from '@/components/layout/Shell.vue'
  import CMSDialog from '@/components/cms/CMSDialog.vue'
  import ServiceForm from '@/components/cms/ServiceForm.vue'
  import StatusBadge from '@/components/ui/badge/StatusBadge.vue'
  import { confirmAction } from '@/utils/alert'


  definePageMeta({
    layout: 'default'
  })

  // ============================================================
  // COMPOSABLES & PLUGINS
  // ============================================================
  const { t } = useI18n()
  const api = useApi()
  const router = useRouter()
  const { success, error: toastError } = useToast()


  // ============================================================
  // STATE
  // ============================================================

  // --- Loading flags ---
  const isLoading = ref(true)
  const isSaving = ref(false)

  // --- Data ---
  const services = ref<any[]>([])

  // --- Modal ---
  const isModalOpen = ref(false)
  const modalMode = ref<'create' | 'edit'>('create') 
  const selectedId = ref<string | number | null>(null) 
  const selectedLang = ref('en')  

  // --- Form ---
  const form = ref<{
    id?: number
    icon: string
    sort_order: number
    title: string
    description: string
  }>({
    id: undefined,
    icon: 'ConciergeBell',
    sort_order: 1,
    title: '',
    description: ''
  })


  // ============================================================
  // TABLE COLUMNS
  // ============================================================
  const columns = [
    {
      accessorKey: 'icon',
      header: 'Icon',
      cell: ({ row }: any) => h('div', { class: 'p-2 rounded-lg bg-slate-100 w-fit' }, [
        h('span', { class: 'text-xs font-mono font-bold text-slate-600' }, row.getValue('icon'))
      ]),
    },
    {
      accessorKey: 'title',
      header: 'Service Title',
      cell: ({ row }: any) => h('div', { class: 'font-medium' }, row.getValue('title')),
    },
    {
      accessorKey: 'localizations',
      header: 'Localizations',
      cell: ({ row }: any) => {
        return h('div', { class: 'flex items-center gap-1.5' }, [
          h('div', { class: 'px-1.5 py-0.5 rounded text-[8px] font-black border tracking-tighter bg-blue-50 text-blue-600 border-blue-100' }, 'EN'),
          h('div', { class: 'px-1.5 py-0.5 rounded text-[8px] font-black border tracking-tighter bg-purple-50 text-purple-600 border-purple-100' }, 'KM')
        ])
      }
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }: any) => h(StatusBadge, { status: row.getValue('status') }),
    },
  ]


  // ============================================================
  // FETCH & DISPLAY
  // ============================================================

  const fetchServices = async () => {
    isLoading.value = true
    try {
      const response = await api.public.get('/api/v1/cms/home', { lang: selectedLang.value }) as any
      if (response.success) {
        services.value = response.data.services
      }
    } catch (err: any) {
      toastError('Failed to fetch Services', err.message)
    } finally {
      isLoading.value = false
    }
  }


  // ============================================================
  // CREATE
  // ============================================================

  const handleCreate = () => {
    modalMode.value = 'create'
    selectedId.value = null
    selectedLang.value = 'en'
    form.value = {
      id: undefined,
      icon: 'ConciergeBell',
      sort_order: services.value.length + 1,
      title: '',
      description: ''
    }
    isModalOpen.value = true
  }


  // ============================================================
  // EDIT
  // ============================================================

  const handleEdit = async (service: any, lang: string = 'en') => {
    modalMode.value = 'edit'
    selectedId.value = service.id
    selectedLang.value = lang
    await refreshEditorData()
    isModalOpen.value = true
  }

  // Fetches fresh data for the currently selected service + language
  // Used by handleEdit and watch(selectedLang)
  const refreshEditorData = async () => {
    if (!selectedId.value) return

    isLoading.value = true
    try {
      const res = await api.public.get('/api/v1/cms/home', { lang: selectedLang.value }) as any
      if (res.success) {
        const currentService = res.data.services.find(
          (s: any) => String(s.id) === String(selectedId.value)
        )
        if (currentService) {
          form.value = { ...currentService }
        }
      }
    } catch (err: any) {
      toastError('Failed to fetch service', err.message)
    } finally {
      isLoading.value = false
    }
  }


  // ============================================================
  // SAVE (shared by create & edit)
  // ============================================================

  const handleSave = async () => {
    isSaving.value = true
    try {
      if (modalMode.value === 'create') {
        // POST new service with current lang
        await api.post('/api/v1/cms/home/services', { ...form.value, langCode: selectedLang.value })
        success('Created', 'New service added successfully')
        isModalOpen.value = false // close modal only on create
      } else {
        // PUT updated service with current lang
        await api.put(`/api/v1/cms/home/services/${selectedId.value}`, { ...form.value, langCode: selectedLang.value })
        success('Updated', `Service saved [${selectedLang.value.toUpperCase()}]`)
        // modal stays open on edit (user may continue editing other langs)
      }
      fetchServices() // refresh table after save
    } catch (err: any) {
      toastError('Operation Failed', err.message)
    } finally {
      isSaving.value = false
    }
  }


  // ============================================================
  // DELETE
  // ============================================================

  const handleDelete = async (service: any) => {
    // Show confirmation dialog before proceeding
    const confirmed = await confirmAction({
      title: 'Confirm Delete',
      description: `Are you sure you want to delete service "${service.title}"?`,
      confirmText: 'Delete',
      variant: 'destructive'
    })

    if (confirmed) {
      try {
        await api.delete(`/api/v1/cms/home/services/${service.id}`)
        success('Deleted', 'Service removed successfully')
        fetchServices() 
      } catch (err: any) {
        toastError('Delete Failed', err.message)
      }
    }
  }


  // ============================================================
  // WATCHER — Language Switch inside Edit Modal
  // ============================================================

  watch(selectedLang, async () => {
    if (isModalOpen.value && selectedId.value && modalMode.value === 'edit') {
      await refreshEditorData()
    }
  })


  // ============================================================
  // LIFECYCLE
  // ============================================================
  onMounted(fetchServices)
</script>

<template>
  <Shell>
    <div class="space-y-6">
      <!-- billflow style header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900">Home Services</h1>
          <p class="text-sm text-slate-500 mt-1">Manage the promotional service cards displayed on the website.</p>
        </div>
        <div class="flex items-center gap-3">
          <Button variant="outline" class="rounded-xl px-6 h-10 transition-all font-bold tracking-tight text-sm border-slate-200" @click="router.push('/cms/service-header')">
            <LayoutTemplate class="w-4 h-4 mr-2" />
            Manage Header
          </Button>
          <Button class="bg-primary hover:bg-primary/90 rounded-xl px-6 h-10 transition-all font-bold tracking-tight text-sm shadow-sm border-none shadow-primary/20" @click="handleCreate">
            <Plus class="w-4 h-4 mr-2" />
            Add New Service
          </Button>
        </div>
      </div>

      <!-- billflow style table -->
      <GlobalTable 
        :data="services" 
        :columns="columns" 
        :loading="isLoading"
        :on-edit="(row) => handleEdit(row, 'en')"
        :on-delete="handleDelete"
      />

      <!-- Localization Hub Dialog -->
      <CMSDialog
        v-model:open="isModalOpen"
        v-model:lang="selectedLang"
        title="Localization Hub"
        :mode="modalMode"
        :loading="isSaving"
        @save="handleSave"
      >
        <ServiceForm 
            v-model="form" 
            :selected-lang="selectedLang" 
        />
      </CMSDialog>
    </div>
  </Shell>
</template>
