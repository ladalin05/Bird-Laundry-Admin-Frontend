<template>
    <div class="p-4 border-b bg-gray-50/50 dark:bg-gray-800/50 flex justify-between items-center">
        <div class="flex items-center gap-2">
            <div class="p-1.5 bg-blue-600 rounded-lg text-white">
                <TableProperties class="w-4 h-4" />
            </div>
            <span class="font-bold text-base tracking-tight text-gray-900 dark:text-gray-100">
                {{ title }}
            </span>
        </div>
        <div class="flex items-center gap-4">
            <Button v-if="hasRows && !readonly" type="button" variant="ghost-destructive" size="sm"
                @click="emit('clear')">
                <Trash2 class="w-4 h-4 mr-2" />
                {{ t('common.clear_all') }}
            </Button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { TableProperties, Trash2 } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'

defineProps<{
    title: string
    hasRows: boolean
    readonly?: boolean
}>()

const emit = defineEmits<{
    (e: 'clear'): void
}>()

const { t } = useI18n()
</script>
