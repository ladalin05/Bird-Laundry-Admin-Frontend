<template>
    <div class="p-3 bg-gray-50/50 dark:bg-gray-800/50 border-b">
        <div class="flex p-1 gap-1.5 bg-gray-200/50 dark:bg-gray-800 rounded-xl overflow-x-auto no-scrollbar">
            <button v-for="type in categories" :key="type.id" type="button" @click="emit('select', type.id)"
                class="relative flex-1 px-6 py-2.5 text-sm font-bold rounded-lg transition-all duration-300 flex items-center justify-center gap-2.5 whitespace-nowrap group"
                :class="activeTab === type.id
                    ? 'bg-white dark:bg-gray-700 text-blue-600 shadow-[0_2px_10px_rgba(37,99,235,0.15)] ring-1 ring-blue-500/10'
                    : 'text-gray-500 hover:text-blue-500 hover:bg-white/50 dark:hover:bg-gray-800/80'">
                <span class="flex items-center gap-1.5">
                    <span class="transition-colors duration-300">{{ type.name_en }}</span>
                    <span class="transition-colors duration-300" :class="activeTab === type.id ? 'text-blue-400' : ''">
                        ({{ type.name_km }})
                    </span>
                </span>
                <Badge v-if="getSelectedCount(type.id) > 0" variant="secondary"
                    class="h-5 px-1.5 min-w-[20px] justify-center bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 transition-all duration-300 scale-100 group-hover:scale-110">
                    {{ getSelectedCount(type.id) }}
                </Badge>
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
import type { TestPlanType } from '@/types'

defineProps<{
    categories: TestPlanType[]
    activeTab: number | null
    getSelectedCount: (tabId: number) => number
}>()

const emit = defineEmits<{
    (e: 'select', id: number): void
}>()
</script>
