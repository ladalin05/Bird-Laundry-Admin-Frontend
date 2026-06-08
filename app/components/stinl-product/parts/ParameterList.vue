<template>
    <div ref="scrollContainer" class="flex-1 overflow-y-auto max-h-[450px] p-4 space-y-3 custom-scrollbar"
        @scroll="emit('scroll', $event)">
        <TransitionGroup name="list" tag="div" class="space-y-3">
            <div v-if="params.length === 0" key="no-data"
                class="flex flex-col items-center justify-center py-16 text-gray-400">
                <div class="bg-gray-50 dark:bg-gray-800 p-4 rounded-full mb-3">
                    <SearchX class="w-8 h-8 opacity-50" />
                </div>
                <p class="text-sm font-medium">{{ t('common.no_data') }}</p>
            </div>
            <ParameterItem v-for="(param, index) in params" :key="param.id" :param="param" :index="index"
                :selected="isSelected(param.id)" @toggle="emit('toggle', $event)" />

            <!-- Loading / End state -->
            <div v-if="hasMore" class="py-4 text-center text-xs text-gray-400 animate-pulse">
                Scroll for more...
            </div>
        </TransitionGroup>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { SearchX } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import ParameterItem from './ParameterItem.vue'

defineProps<{
    params: any[]
    isSelected: (id: number) => boolean
    hasMore: boolean
}>()

const emit = defineEmits<{
    (e: 'scroll', event: Event): void
    (e: 'toggle', id: number): void
}>()

const { t } = useI18n()
const scrollContainer = ref<HTMLElement | null>(null)

defineExpose({
    scrollContainer
})
</script>
