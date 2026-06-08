<template>
    <div
        class="col-span-12 lg:col-span-4 flex flex-col border rounded-xl overflow-hidden bg-white dark:bg-gray-900 shadow-md border-gray-200/60">
        <div class="p-4 border-b bg-gray-50/80 dark:bg-gray-800/80 backdrop-blur-sm flex justify-between items-center">
            <div class="flex items-center gap-2">
                <div class="p-1.5 bg-blue-500 rounded-lg text-white shadow-sm shadow-blue-500/30">
                    <TestTubeDiagonal class="w-4 h-4" />
                </div>
                <span class="text-lg tracking-tight">{{ t('common.selected_parameters') }}</span>
            </div>
            <Badge variant="secondary"
                class="bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 font-bold px-2 py-0.5">
                {{ selectedParams.length }}
            </Badge>
        </div>
        <div
            class="px-4 py-2 bg-gray-50/30 dark:bg-gray-800/30 border-b flex items-center justify-between text-[10px] text-gray-400">
            <span class="text-sm flex items-center gap-1 font-bold tracking-wider text-blue-500/80">
                {{ categoryName }}
            </span>
            <button v-if="selectedParams.length > 0" @click="emit('clear')"
                class="text-red-400 hover:text-red-500 transition-colors uppercase font-bold tracking-tight">
                Clear All
            </button>
        </div>

        <div
            class="flex-1 overflow-y-auto max-h-[500px] p-4 space-y-3 bg-white/50 dark:bg-gray-900/50 custom-scrollbar flex flex-col">
            <TransitionGroup name="list" tag="div" class="space-y-3 flex-1 flex flex-col">
                <div v-if="selectedParams.length === 0" key="empty"
                    class="flex-1 flex flex-col items-center justify-center text-gray-300">
                    <div class="p-4 border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-2xl mb-4">
                        <PackageOpen class="w-12 h-12 opacity-30" />
                    </div>
                    <p class="text-xs font-medium italic">{{ t('common.no_data') }}</p>
                </div>
                <ParameterCartItem v-for="(param, index) in selectedParams" :key="param.id" :param="param"
                    :index="index" @remove="emit('remove', $event)" />
            </TransitionGroup>
        </div>

        <!-- Summary Card -->
        <div class="p-4 border-t bg-blue-600 dark:bg-blue-700 mt-auto shadow-[0_-4px_10px_rgba(37,99,235,0.1)]">
            <div class="flex justify-between items-center">
                <div class="text-blue-100 text-xs font-medium uppercase tracking-wider">{{ t('common.total_price') }}
                </div>
                <div class="text-white font-black text-lg leading-tight">
                    {{ totalPrice.toLocaleString() }} ៛
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
import { TestTubeDiagonal, PackageOpen } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import ParameterCartItem from './ParameterCartItem.vue'

defineProps<{
    categoryName: string
    selectedParams: any[]
    totalPrice: number
}>()

const emit = defineEmits<{
    (e: 'remove', id: number): void
    (e: 'clear'): void
}>()

const { t } = useI18n()
</script>
