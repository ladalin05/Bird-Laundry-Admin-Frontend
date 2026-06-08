<script setup lang="ts">
import {
  LayoutDashboard,
  ChevronLeft,
  ChevronRight,
  Users,
  Settings,
  ShieldCheck,
  Image as ImageIcon,
  Newspaper,
  HelpCircle,
  MessageSquareQuote,
  CreditCard,
  BookOpen,
  Languages,
  Wrench,
  Phone,
  LayoutTemplate,
  Lightbulb, 
  Palette,     
  PlusSquare,
  ShoppingBag,
  WashingMachine,
  ShoppingCart,
  Clock,
  Weight,
} from 'lucide-vue-next'
import { computed, ref, onMounted, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import SidebarSkeleton from './SidebarSkeleton.vue'

const route = useRoute()
const authStore = useAuthStore()

const currentPath = ref(route.path)

onMounted(() => {
  currentPath.value = route.path
})

watch(() => route.path, (newPath) => {
  currentPath.value = newPath
})

const isActive = (path: string) => {
  const normalizedCurrent = currentPath.value.replace(/\/$/, '') || '/'
  const normalizedTarget = path.replace(/\/$/, '') || '/'
  
  // Exact match is always true highlight
  if (normalizedCurrent === normalizedTarget) return true
  
  // For dashboard (root)
  if (normalizedTarget === '/') return normalizedCurrent === '/'

  // For CMS Dashboard specifically, we want to highlight it ONLY if it's the current page
  // We do NOT want it highlighted if we are on hero, services, etc.
  if (normalizedTarget === '/cms') {
    return normalizedCurrent === '/cms'
  }

  // Sub-path matching for things like /admins/[id] or /cms/services/[id]
  return normalizedCurrent.startsWith(normalizedTarget + '/')
}

defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  toggle: []
}>()

type MenuItem = {
  name: string
  icon: any
  path: string
  permission?: string
}

type MenuGroup = {
  title?: string
  items: MenuItem[]
}

const menuGroups: MenuGroup[] = [
  {
    title: 'sidebar.group.general',
    items: [
      { name: 'sidebar.dashboard', icon: LayoutDashboard, path: '/' },
    ]
  },
  {
    title: 'sidebar.group.operations',
    items: [
      { name: 'sidebar.request_collection', icon: ShoppingBag, path: '/request-collection' },
      { name: 'sidebar.orders', icon: ShoppingCart, path: '/orders' },
      { name: 'sidebar.laundry_services', icon: WashingMachine, path: '/laundry-services' },
      { name: 'sidebar.service_fees', icon: Weight, path: '/service-fees' },
      { name: 'sidebar.driver_zone', icon: Users, path: '/driver-zone' },
      { name: 'sidebar.order_status', icon: ImageIcon, path: '/order-status' },
      { name: 'sidebar.time_slots', icon: Clock, path: '/time-slots' },
    ]
  },
  {
    title: 'sidebar.group.users_management',
    items: [
      { name: 'sidebar.customers', icon: Users, path: '/customers' },
      { name: 'sidebar.drivers', icon: Users, path: '/drivers' },
    ]
  },
  {
    title: 'sidebar.group.cms',
    items: [
      { name: 'sidebar.cms_dashboard', icon: LayoutDashboard, path: '/cms' },
      { name: 'sidebar.hero_section', icon: ImageIcon, path: '/cms/hero' },
      { name: 'sidebar.services_header', icon: LayoutTemplate, path: '/cms/service-header' },
      { name: 'sidebar.pricing_header', icon: LayoutTemplate, path: '/cms/pricing-header' },
      { name: 'sidebar.request_header', icon: LayoutTemplate, path: '/cms/request-header' },
      { name: 'sidebar.how_it_works_header', icon: LayoutTemplate, path: '/cms/how-it-works-header' },
      { name: 'sidebar.user_dashboard_header', icon: LayoutTemplate, path: '/cms/user-dashboard-header' },
      { name: 'sidebar.how_it_works_steps', icon: Lightbulb, path: '/cms/how-it-works' },
      { name: 'sidebar.branding', icon: Palette, path: '/cms/branding' },
      { name: 'sidebar.contact_us', icon: Phone, path: '/cms/contact-us' },
      { name: 'sidebar.home_services', icon: Wrench, path: '/cms/services' },           // ✅ changed from Settings
      { name: 'sidebar.home_additional_services', icon: PlusSquare, path: '/cms/additional-services' },
      { name: 'sidebar.languages', icon: Languages, path: '/cms/languages' },
      { name: 'sidebar.banners', icon: ImageIcon, path: '/cms/banners', permission: 'banner.view' },
      { name: 'sidebar.news', icon: Newspaper, path: '/cms/news', permission: 'news.view' },
      { name: 'sidebar.faqs', icon: HelpCircle, path: '/cms/faqs', permission: 'faq.view' },
      { name: 'sidebar.testimonials', icon: MessageSquareQuote, path: '/cms/testimonials', permission: 'testimonial.view' },
      { name: 'sidebar.guides', icon: BookOpen, path: '/cms/guides', permission: 'guide.view' },
      { name: 'sidebar.exchange_rate', icon: CreditCard, path: '/cms/exchange-rate' },
    ]
  },
  {
    title: 'sidebar.group.security',
    items: [
      { name: 'sidebar.users', icon: Users, path: '/admins', permission: 'user.view' },
      { name: 'sidebar.roles', icon: ShieldCheck, path: '/roles', permission: 'roles.view' },
    ]
  },
  {
    title: 'sidebar.group.system',                                                        // ✅ added missing title
    items: [
      { name: 'sidebar.settings', icon: Settings, path: '/settings', permission: 'setting.view' },
    ]
  },
]

// Filter menu items based on permissions
const filteredGroups = computed(() => {
  return menuGroups.map(group => ({
    ...group,
    items: group.items.filter(item => !item.permission || authStore.can(item.permission))
  })).filter(group => group.items.length > 0)
})
</script>

<template>
  <aside
    class="fixed left-0 top-16 h-[calc(100vh-4rem)] bg-card border-r transition-all duration-300 z-40 flex flex-col"
    :class="open ? 'w-64' : 'w-16'">
    <!-- Navigation -->
    <nav class="flex-1 p-3 space-y-4 overflow-y-auto">
      <ClientOnly>
        <div v-for="(group, groupIdx) in filteredGroups" :key="groupIdx" class="space-y-1">
          <!-- Group Title -->
          <div v-if="open && group.title" class="px-3 mb-2">
            <p class="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">
              {{ $t(group.title) }}
            </p>
          </div>
          <div v-else-if="!open && group.title && groupIdx !== 0" class="px-2 py-2">
            <Separator class="bg-muted/50" />
          </div>

          <!-- Group Items -->
          <div class="space-y-1">
            <template v-for="item in group.items" :key="item.path">
              <Button :variant="isActive(item.path) ? 'default' : 'ghost'" as-child class="w-full" :class="[
                open ? 'justify-start px-3 gap-3' : 'justify-center px-0'
              ]">
                <NuxtLink :to="item.path">
                  <component :is="item.icon" class="flex-shrink-0" :class="open ? 'h-5 w-5' : 'h-6 w-6'"
                    :stroke-width="isActive(item.path) ? 2.5 : 2" />
                  <span v-if="open" class="text-sm">
                    {{ $t(item.name) }}
                  </span>
                </NuxtLink>
              </Button>
            </template>
          </div>
        </div>
        <template #fallback>
          <SidebarSkeleton :open="open" />
        </template>
      </ClientOnly>
    </nav>

    <!-- Rounded Toggle Button (Absolute Positioned) -->
    <button
      class="absolute -right-3 top-1/2 transform -translate-y-1/2 bg-page border shadow-sm rounded-full p-1.5 hover:bg-secondary hover:text-secondary-foreground transition-colors z-50 flex items-center justify-center cursor-pointer"
      :aria-label="open ? 'Close sidebar' : 'Open sidebar'" @click="emit('toggle')">
      <ChevronLeft v-if="open" class="h-3 w-3 text-foreground" />
      <ChevronRight v-else class="h-3 w-3 text-foreground" />
    </button>
  </aside>
</template>
