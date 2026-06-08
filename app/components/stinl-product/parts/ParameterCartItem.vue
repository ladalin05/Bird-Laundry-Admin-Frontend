<template>
    <div
        class="flex items-center justify-between p-3 border rounded-xl bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
        <div class="absolute left-0 top-0 bottom-0 w-1 bg-blue-500/20"></div>
        <div class="flex-1 min-w-0 pl-1">
            <div class="font-semibold text-xs text-gray-700 dark:text-gray-200 truncate flex items-center gap-2">
                <span>{{ param.name_en }} ({{ param.name }})</span>
            </div>
            <div class="flex items-center justify-between mt-0.5">
                <div class="text-[10px] text-gray-400 font-mono">
                    {{ param.public_service_code }}
                </div>
                <div class="text-[11px] font-bold text-blue-600 dark:text-blue-400">
                    {{ param.price.toLocaleString() }} ៛
                </div>
            </div>
        </div>
        <button type="button" @click="emit('remove', param.id)"
            class="ml-3 p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all transform group-hover:scale-110">
            <X class="w-3.5 h-3.5" />
        </button>
    </div>
</template>

<script setup lang="ts">
import { X } from 'lucide-vue-next'

defineProps<{
    param: any
    index: number
}>()

const emit = defineEmits<{
    (e: 'remove', id: number): void
}>()
</script>
