<script setup lang="ts">
import { ref } from 'vue'
import GlobalFooter from '@/components/layout/GlobalFooter.vue'

const sidebarOpen = ref(true)

const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value
}
</script>
<template>
  <div class="min-h-screen bg-background flex flex-col">
    <!-- Navbar (Fixed Top) -->
    <LayoutNavBar class="z-50" />

    <div class="flex flex-1 pt-16">
      <!-- Sidebar (Below Navbar) -->
      <!-- We might need to adjust Sidebar CSS if it was fixed full height. 
           Let's wrap it or rely on its existing fixed positioning but adding top padding/margin? 
           Existing Sidebar is 'fixed left-0 top-0 h-screen'. It will cover the Navbar logo if z-index is high.
           If we want it below Navbar, we need to change its top to top-16 and height to h-[calc(100vh-4rem)].
           But I cannot edit Sidebar in this step easily without multi-file edit. 
           For now, let's put it back and we might need to patch Sidebar.vue next.
      -->
      <LayoutSidebar :open="sidebarOpen" class="!top-16 !h-[calc(100vh-4rem)]" @toggle="toggleSidebar" />

      <!-- Main Content -->
      <main class="flex-1 bg-background transition-all duration-300 flex flex-col"
        :class="{ 'ml-64': sidebarOpen, 'ml-16': !sidebarOpen }">
        <slot />
      </main>
    </div>

    <!-- Footer -->
    <GlobalFooter :class="{ 'ml-64': sidebarOpen, 'ml-16': !sidebarOpen }" />
  </div>
</template>
