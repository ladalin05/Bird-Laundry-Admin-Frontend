<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

const semanticColors = [
  { name: 'Primary', class: 'bg-primary' },
  { name: 'Secondary', class: 'bg-secondary' },
  { name: 'Destructive', class: 'bg-destructive' },
  { name: 'Success', class: 'bg-success' },
  { name: 'Warning', class: 'bg-warning' },
  { name: 'Info', class: 'bg-info' },
  { name: 'Accent', class: 'bg-accent' },
  { name: 'Muted', class: 'bg-muted' },
]

const brandColors = [
  { name: 'MISTI Cyan', class: 'bg-misti-cyan' },
  { name: 'MISTI Orange', class: 'bg-misti-orange' },
  { name: 'MISTI Green', class: 'bg-misti-green' },
  { name: 'MISTI Gold', class: 'bg-misti-gold' },
  { name: 'MISTI Purple', class: 'bg-misti-purple' },
  { name: 'MISTI Yellow', class: 'bg-misti-yellow' },
  { name: 'MISTI Red', class: 'bg-misti-red' },
]

const neutralColors = [
  { name: 'N900', class: 'bg-misti-neutral-900' },
  { name: 'N800', class: 'bg-misti-neutral-800' },
  { name: 'N700', class: 'bg-misti-neutral-700' },
  { name: 'N600', class: 'bg-misti-neutral-600' },
  { name: 'N500', class: 'bg-misti-neutral-500' },
  { name: 'N400', class: 'bg-misti-neutral-400' },
  { name: 'N300', class: 'bg-misti-neutral-300' },
  { name: 'N200', class: 'bg-misti-neutral-200' },
  { name: 'N100', class: 'bg-misti-neutral-100' },
]
</script>

<template>
  <div class="p-8 space-y-12 bg-background min-h-screen" style="margin-bottom: 500px;">

    <!-- Header -->
    <div class="space-y-2">
      <h1 class="text-3xl font-bold tracking-tight">Design System</h1>
      <p class="text-muted-foreground">Component library and MISTI color system verification.</p>
    </div>

    <!-- Colors -->
    <section class="space-y-8">
      <div class="space-y-6">
        <h2 class="text-2xl font-semibold border-b pb-2">Semantic Colors</h2>
        <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <div v-for="color in semanticColors" :key="color.name" class="space-y-2">
            <div :class="['w-full h-12 rounded-md border', color.class]" />
            <p class="text-sm font-medium">{{ color.name }}</p>
          </div>
        </div>
      </div>

      <div class="space-y-6">
        <h2 class="text-2xl font-semibold border-b pb-2">MISTI Brand Primitives</h2>
        <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <div v-for="color in brandColors" :key="color.name" class="space-y-2">
            <div :class="['w-full h-12 rounded-md border', color.class]" />
            <p class="text-sm font-medium">{{ color.name }}</p>
          </div>
        </div>
      </div>

      <div class="space-y-6">
        <h2 class="text-2xl font-semibold border-b pb-2">Neutral Spectrum</h2>
        <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div v-for="color in neutralColors" :key="color.name" class="space-y-2">
            <div :class="['w-full h-12 rounded-md border', color.class]" />
            <p class="text-sm font-medium">{{ color.name }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Components -->
    <section class="space-y-10">
      <h2 class="text-2xl font-semibold border-b pb-2">Professional Button System</h2>

      <!-- Primary Button States -->
      <div class="space-y-4">
        <h3 class="text-lg font-medium">Primary States (Brand Cyan)</h3>
        <div class="flex flex-wrap items-center gap-8">
          <div class="flex flex-col gap-2">
            <span class="text-xs text-muted-foreground">Default</span>
            <Button>New Vendor</Button>
          </div>
          <div class="flex flex-col gap-2">
            <span class="text-xs text-muted-foreground">Disabled</span>
            <Button disabled>New Vendor</Button>
          </div>
        </div>
      </div>

      <!-- Secondary Button States -->
      <div class="space-y-4">
        <h3 class="text-lg font-medium">Secondary States (Neutral Cancel)</h3>
        <div class="flex flex-wrap items-center gap-8">
          <div class="flex flex-col gap-2">
            <span class="text-xs text-muted-foreground">Default</span>
            <Button variant="secondary">Cancel</Button>
          </div>
          <div class="flex flex-col gap-2">
            <span class="text-xs text-muted-foreground">Disabled</span>
            <Button variant="secondary" disabled>Cancel</Button>
          </div>
        </div>
      </div>

      <!-- Brand Variants -->
      <div class="space-y-4">
        <h3 class="text-lg font-medium">Brand Variants</h3>
        <div class="flex flex-wrap gap-4">
          <Button variant="orange">Orange Button</Button>
          <Button variant="green">Green Button</Button>
          <Button variant="gold">Gold Button</Button>
          <Button variant="purple">Purple Button</Button>
          <Button variant="link-primary">Link Style Button</Button>
        </div>
      </div>
    </section>

    <section class="space-y-6">
      <h2 class="text-2xl font-semibold border-b pb-2">Legacy Components</h2>

      <div class="space-y-4">
        <h3 class="text-lg font-medium">Buttons</h3>
        <div class="flex flex-wrap gap-4">
          <Button>Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
        </div>
      </div>

      <div class="space-y-4">
        <h3 class="text-lg font-medium">Badges</h3>
        <div class="flex flex-wrap gap-4">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="destructive">Destructive</Badge>
          <Badge variant="outline">Outline</Badge>
        </div>
      </div>

      <div class="space-y-4 max-w-sm">
        <h3 class="text-lg font-medium">Forms</h3>
        <div class="space-y-2">
          <Label for="example-input">Input Label</Label>
          <Input id="example-input" placeholder="Enter text..." />
        </div>
        <div class="space-y-2">
          <Label for="example-textarea">Textarea Label</Label>
          <Textarea id="example-textarea" placeholder="Enter description..." />
        </div>
      </div>
    </section>

  </div>
</template>
