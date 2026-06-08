<script setup lang="ts">
  import { ref, onMounted, h, computed } from 'vue'
  import { useApi } from '@/utils/api'
  import { useToast } from '@/composables/useToast'
  import { Pencil, MapPin, Mail, Phone, Globe, CheckCircle, XCircle } from 'lucide-vue-next'
  import Shell from '@/components/layout/Shell.vue'
  import CMSDialog from '@/components/cms/CMSDialog.vue'
  import ContactSettingsForm from '@/components/cms/ContactSettingsForm.vue'

  definePageMeta({ layout: 'default' })

  const api = useApi()
  const { success, error: toastError } = useToast()

  const isLoading = ref(true)
  const isSaving  = ref(false)
  const isModalOpen = ref(false)
  const selectedId  = ref<string | null>(null)
  const data        = ref<any>(null)

  const form = ref({
    address_text: '',
    latitude:     '',
    longitude:    '',
    email:        '',
    status:       0,
    phone:        '',
    fb_url:       '',
    ig_url:       '',
    tw_url:       '',
    telegram_url: '',
    whatsapp_url: '',
    messenger_url:'',
  })

  // ── Fetch ──────────────────────────────────────────────────────
  const fetchContact = async () => {
    isLoading.value = true
    try {
      const response = await api.public.get('/api/v1/cms/home') as any
      if (response.success) data.value = response.data.contact_settings
    } catch (err: any) {
      toastError('Failed to fetch Contact Settings', err.message)
    } finally {
      isLoading.value = false
    }
  }

  // ── Edit ───────────────────────────────────────────────────────
  const openEdit = () => {
    if (!data.value) return
    selectedId.value = data.value.id
    form.value = {
      address_text:  data.value.address_text  ?? '',
      latitude:      data.value.latitude      ?? '',
      longitude:     data.value.longitude     ?? '',
      email:         data.value.email         ?? '',
      status:        data.value.status        ?? 0,
      phone:         data.value.phone         ?? '',
      fb_url:        data.value.fb_url        ?? '',
      ig_url:        data.value.ig_url        ?? '',
      tw_url:        data.value.tw_url        ?? '',
      telegram_url:  data.value.telegram_url  ?? '',
      whatsapp_url:  data.value.whatsapp_url  ?? '',
      messenger_url: data.value.messenger_url ?? '',
    }
    isModalOpen.value = true
  }

  // ── Save ───────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!selectedId.value) return
    isSaving.value = true
    try {
      await api.put(`/api/v1/cms/home/contact-setting/${selectedId.value}`, {
        address_text:  form.value.address_text,
        latitude:      form.value.latitude  !== '' ? Number(form.value.latitude)  : null,
        longitude:     form.value.longitude !== '' ? Number(form.value.longitude) : null,
        email:         form.value.email        || null,
        status:        form.value.status,
        phone:         form.value.phone        || null,
        fb_url:        form.value.fb_url       || null,
        ig_url:        form.value.ig_url       || null,
        tw_url:        form.value.tw_url       || null,
        telegram_url:  form.value.telegram_url  || null,
        whatsapp_url:  form.value.whatsapp_url  || null,
        messenger_url: form.value.messenger_url || null,
      })
      success('Updated', 'Contact settings saved successfully')
      await fetchContact()
      isModalOpen.value = false
    } catch (err: any) {
      toastError('Operation Failed', err.message)
    } finally {
      isSaving.value = false
    }
  }

  // ── Channels helper ────────────────────────────────────────────
  const channels = computed(() => [
    { label: 'Telegram',  url: data.value?.telegram_url,  color: '#29A8E8', icon: '/icons8-telegram-94.png' },
    { label: 'WhatsApp',  url: data.value?.whatsapp_url,  color: '#25D366', icon: '/icons8-whatsapp-94.png' },
    { label: 'Messenger', url: data.value?.messenger_url, color: '#0078FF', icon: '/icons8-messenger-96.png' },
    { label: 'Facebook',  url: data.value?.fb_url,        color: '#1877F2', icon: null },
    { label: 'Instagram', url: data.value?.ig_url,        color: '#E1306C', icon: null },
    { label: 'Twitter/X', url: data.value?.tw_url,        color: '#1DA1F2', icon: null },
  ])

  onMounted(fetchContact)
</script>

<template>
  <Shell>
    <div class="space-y-6">

      <!-- Page header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900">Contact Settings</h1>
          <p class="text-sm text-slate-500 mt-1">Manage contact info and messaging channels</p>
        </div>
        <Button
          v-if="data"
          class="bg-primary hover:bg-primary/90 rounded-xl px-6 h-10 font-bold text-sm"
          @click="openEdit"
        >
          <Pencil class="w-4 h-4 mr-2" />
          Edit
        </Button>
      </div>

      <!-- Loading skeleton -->
      <div v-if="isLoading" class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div v-for="i in 4" :key="i" class="h-24 bg-slate-100 animate-pulse rounded-2xl" />
      </div>

      <!-- Content -->
      <div v-else-if="data" class="space-y-6">

        <!-- Basic info cards -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">

          <!-- Address -->
          <div class="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm md:col-span-3">
            <div class="flex items-start gap-3">
              <div class="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                <MapPin class="w-4 h-4 text-blue-600" />
              </div>
              <div class="min-w-0">
                <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Address</p>
                <p class="text-sm text-slate-800 leading-relaxed">{{ data.address_text || '—' }}</p>
                <p v-if="data.latitude && data.longitude" class="text-xs text-slate-400 mt-1">
                  {{ data.latitude }}, {{ data.longitude }}
                </p>
              </div>
            </div>
          </div>

          <!-- Email -->
          <div class="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-xl bg-teal-50 flex items-center justify-center flex-shrink-0">
                <Mail class="w-4 h-4 text-teal-600" />
              </div>
              <div class="min-w-0">
                <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Email</p>
                <p class="text-sm text-slate-800 truncate">{{ data.email || '—' }}</p>
              </div>
            </div>
          </div>

          <!-- Phone -->
          <div class="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-xl bg-green-50 flex items-center justify-center flex-shrink-0">
                <Phone class="w-4 h-4 text-green-600" />
              </div>
              <div class="min-w-0">
                <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Phone</p>
                <p class="text-sm text-slate-800">{{ data.phone || '—' }}</p>
              </div>
            </div>
          </div>

          <!-- Status -->
          <div class="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
            <div class="flex items-center gap-3">
              <div :class="['w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0', data.status === 1 ? 'bg-emerald-50' : 'bg-slate-100']">
                <CheckCircle v-if="data.status === 1" class="w-4 h-4 text-emerald-600" />
                <XCircle v-else class="w-4 h-4 text-slate-400" />
              </div>
              <div>
                <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Status</p>
                <span :class="['inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold', data.status === 1 ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500']">
                  {{ data.status === 1 ? 'Active' : 'Inactive' }}
                </span>
              </div>
            </div>
          </div>

        </div>

        <!-- Messaging channels -->
        <div class="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
          <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Messaging Channels</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div
              v-for="ch in channels"
              :key="ch.label"
              class="flex items-center gap-3 p-3 rounded-xl border"
              :class="ch.url ? 'border-slate-100 bg-slate-50' : 'border-dashed border-slate-200 bg-white opacity-50'"
            >
              <!-- Icon -->
              <div
                class="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                :style="ch.url ? { backgroundColor: ch.color } : { backgroundColor: '#f1f5f9' }"
              >
                <img v-if="ch.icon" :src="ch.icon" :alt="ch.label" class="w-5 h-5 object-contain" />
                <Globe v-else class="w-4 h-4 text-white" />
              </div>

              <!-- Info -->
              <div class="min-w-0 flex-1">
                <p class="text-xs font-semibold text-slate-700">{{ ch.label }}</p>
                <a
                  v-if="ch.url"
                  :href="ch.url"
                  target="_blank"
                  class="text-xs text-blue-500 hover:underline truncate block max-w-[140px]"
                >
                  {{ ch.url }}
                </a>
                <p v-else class="text-xs text-slate-400">Not configured</p>
              </div>

              <!-- Status dot -->
              <div
                class="w-2 h-2 rounded-full flex-shrink-0"
                :class="ch.url ? 'bg-emerald-400' : 'bg-slate-300'"
              />
            </div>
          </div>
        </div>

      </div>

      <!-- Empty state -->
      <div v-else class="text-center py-16 text-slate-400 text-sm">
        No contact settings found.
      </div>

      <!-- Edit dialog -->
      <CMSDialog
        v-model:open="isModalOpen"
        title="Edit Contact Settings"
        mode="edit"
        :loading="isSaving"
        @save="handleSave"
      >
        <ContactSettingsForm v-model="form" />
      </CMSDialog>

    </div>
  </Shell>
</template>
