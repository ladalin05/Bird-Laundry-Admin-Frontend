<script setup lang="ts">
import { 
  ImageIcon, 
  ConciergeBell, 
  Languages, 
  LayoutTemplate, 
  ArrowRight,
  Monitor,
  Settings2
} from 'lucide-vue-next'
import Shell from '@/components/layout/Shell.vue'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

definePageMeta({
  layout: 'default'
})

const cmsSections = [
  {
    title: 'Hero Section',
    description: 'Manage the main landing page hero image, titles, and call-to-action buttons.',
    icon: ImageIcon,
    path: '/cms/hero',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50'
  },
  {
    title: 'Home Services',
    description: 'Edit the service cards displayed on the home page (icons, titles, and descriptions).',
    icon: ConciergeBell,
    path: '/cms/services',
    color: 'text-teal-600',
    bgColor: 'bg-teal-50'
  },
  {
    title: 'Services Header',
    description: 'Manage the badge, main title, and subtitle shown above the services section.',
    icon: LayoutTemplate,
    path: '/cms/service-header',
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-50'
  },
  {
    title: 'CMS Languages',
    description: 'Configure and manage supported languages and their activation status across CMS content.',
    icon: Languages,
    path: '/cms/languages',
    color: 'text-purple-600',
    bgColor: 'bg-purple-50'
  },
  {
    title: 'How It Works Header',
    description: 'Manage the title parts of the "How It Works" section.',
    icon: LayoutTemplate,
    path: '/cms/how-it-works-header',
    color: 'text-orange-600',
    bgColor: 'bg-orange-50'
  },
  {
    title: 'How It Works Steps',
    description: 'Manage the individual steps that explain the laundry process.',
    icon: ConciergeBell,
    path: '/cms/how-it-works',
    color: 'text-amber-600',
    bgColor: 'bg-amber-50'
  }
]
</script>

<template>
  <Shell>
    <div class="space-y-8">
      <!-- Header -->
      <div class="flex items-end justify-between">
        <div>
          <div class="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-wider mb-2">
            <Settings2 class="w-4 h-4" />
            Control Center
          </div>
          <h1 class="text-3xl font-black tracking-tight text-slate-900">Content Management</h1>
          <p class="text-slate-500 mt-2 text-lg">Unify your brand voice across the digital platform.</p>
        </div>
        
        <div class="hidden md:flex items-center gap-3 px-4 py-2 rounded-2xl bg-slate-50 border border-slate-100 italic text-slate-400 text-sm">
          <Monitor class="w-4 h-4" />
          Live Website synchronization active
        </div>
      </div>

      <!-- Dashboard Grid -->
      <div class="grid md:grid-cols-2 gap-6">
        <template v-for="section in cmsSections" :key="section.path">
          <NuxtLink :to="section.path" class="group block">
            <Card class="h-full border-slate-200 transition-all duration-300 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1 group-hover:border-primary/20">
              <CardHeader class="flex flex-row items-start gap-5 pb-4">
                <div :class="['p-4 rounded-2xl transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3', section.bgColor, section.color]">
                  <component :is="section.icon" class="w-8 h-8" />
                </div>
                <div class="space-y-1">
                  <CardTitle class="text-xl font-bold group-hover:text-primary transition-colors">
                    {{ section.title }}
                  </CardTitle>
                  <CardDescription class="text-slate-500 leading-relaxed pt-1">
                    {{ section.description }}
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent class="flex justify-end pt-0 pb-6 pr-6">
                <div class="flex items-center gap-2 text-sm font-bold text-primary opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                  Manage Section
                  <ArrowRight class="w-4 h-4" />
                </div>
              </CardContent>
            </Card>
          </NuxtLink>
        </template>
      </div>
    </div>
  </Shell>
</template>
