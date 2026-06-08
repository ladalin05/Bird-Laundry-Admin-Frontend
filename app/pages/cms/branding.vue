<script setup lang="ts">
  // ============================================================
  // IMPORTS
  // ============================================================
  import { ref, onMounted, h, watch } from 'vue'
  import { useApi } from '@/utils/api'
  import { useToast } from '@/composables/useToast'
  import { Pencil } from 'lucide-vue-next'
  import GlobalTable from '@/components/ui/data-table/GlobalTable.vue'
  import Shell from '@/components/layout/Shell.vue'
  import CMSDialog from '@/components/cms/CMSDialog.vue'
  import BrandingForm from '@/components/cms/BrandingForm.vue'
  import StatusBadge from '@/components/ui/badge/StatusBadge.vue'
  import { confirmAction } from '@/utils/alert'

  definePageMeta({
    layout: 'default'
  })

  // ============================================================
  // COMPOSABLES & PLUGINS
  // ============================================================
  const api = useApi()
  const { success, error: toastError } = useToast()

  // ============================================================
  // STATE
  // ============================================================

  const isLoading = ref(true)
  const isSaving = ref(false)

  const branding = ref<any[]>([])

  const isModalOpen = ref(false)

  const selectedId = ref<string | null>(null)
  const selectedLang = ref('en')

  const form = ref({
    status: 0,
    favicon: '',
    logo: '',
    brand_name: '',
    slogan: ''
  })

  // ============================================================
  // TABLE COLUMNS
  // ============================================================
  const columns = [
    {
      accessorKey: 'logo',
      header: 'Logo',
      cell: ({ row }: any) =>
        h('img', { src: row.getValue('logo'), class: 'h-10 w-auto object-contain' }),
    },
    {
      accessorKey: 'brand_name',
      header: 'Brand Name',
      cell: ({ row }: any) =>
        h('div', { class: 'font-medium' }, row.getValue('brand_name')),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }: any) => h(StatusBadge, { status: row.getValue('status') }),
    }
  ]

  // ============================================================
  // FETCH
  // ============================================================

  const fetchBranding = async () => {
    isLoading.value = true
    try {
      const response = await api.public.get('/api/v1/cms/home', {
        lang: selectedLang.value
      }) as any

      if (response.success) {
        branding.value = [response.data.branding]
      }
    } catch (err: any) {
      toastError('Failed to fetch Branding', err.message)
    } finally {
      isLoading.value = false
    }
  }

  // ============================================================
  // EDIT
  // ============================================================

  const handleEdit = (item: any, lang: string = 'en') => {
    selectedId.value = item.id
    selectedLang.value = lang

    form.value = {
      status: item.status,
      favicon: item.favicon,
      logo: item.logo,
      brand_name: item.brand_name,
      slogan: item.slogan ?? '',
    }

    isModalOpen.value = true
  }

  // ============================================================
  // SAVE
  // ============================================================

  const handleSave = async () => {
    if (!selectedId.value) return

    isSaving.value = true
    try {
      await api.put(`/api/v1/cms/home/branding/${selectedId.value}`, {
        status: form.value.status,
        favicon: form.value.favicon,
        langCode: selectedLang.value,
        logo: form.value.logo,
        brand_name: form.value.brand_name,
        slogan: form.value.slogan,
      })

      success('Updated', `Branding saved [${selectedLang.value.toUpperCase()}]`)
      await fetchBranding()
      isModalOpen.value = false
    } catch (err: any) {
      toastError('Operation Failed', err.message)
    } finally {
      isSaving.value = false
    }
  }

  // ============================================================
  // DELETE
  // ============================================================

  const handleDelete = async (item: any) => {
    const confirmed = await confirmAction({
      title: 'Confirm Delete',
      description: `Delete branding "${item.brand_name}"?`,
      confirmText: 'Delete',
      variant: 'destructive'
    })

    if (confirmed) {
      try {
        await api.delete(`/api/v1/cms/home/branding/${item.id}`)
        success('Deleted', 'Branding removed')
        await fetchBranding()
      } catch (err: any) {
        toastError('Delete Failed', err.message)
      }
    }
  }

  // ============================================================
  // WATCH
  // ============================================================

  watch(selectedLang, async () => {
    await fetchBranding()

    if (isModalOpen.value && selectedId.value) {
      const current = branding.value[0]
      if (current) {
        form.value = {
          status: current.status,
          favicon: current.favicon,
          logo: current.logo,
          brand_name: current.brand_name,
          slogan: current.slogan ?? '',
        }
      }
    }
  })

  // ============================================================
  // LIFECYCLE
  // ============================================================
  onMounted(fetchBranding)
</script>

<template>
  <Shell>
    <div class="space-y-6">

      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900">
            Home Branding
          </h1>
          <p class="text-sm text-slate-500 mt-1">
            Manage homepage branding settings
          </p>
        </div>

        <Button
          v-if="branding.length > 0"
          class="bg-primary hover:bg-primary/90 rounded-xl px-6 h-10 font-bold text-sm"
          @click="handleEdit(branding[0])"
        >
          <Pencil class="w-4 h-4 mr-2" />
          Edit Branding
        </Button>
      </div>

      <GlobalTable
        :data="branding"
        :columns="columns"
        :loading="isLoading"
        :on-edit="(row) => handleEdit(row, 'en')"
        :on-delete="handleDelete"
      />

      <CMSDialog
        v-model:open="isModalOpen"
        v-model:lang="selectedLang"
        title="Home Branding"
        mode="edit"
        :loading="isSaving"
        @save="handleSave"
      >
        <BrandingForm
          v-model="form"
          :selected-lang="selectedLang"
        />
      </CMSDialog>

    </div>
  </Shell>
</template>