<template>
    <label :id="'param-' + param.id"
        class="group flex items-center p-4 border rounded-xl cursor-pointer transition-all duration-300 relative overflow-hidden select-none"
        :class="selected
            ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/10 shadow-md shadow-blue-500/10 ring-1 ring-blue-500/20'
            : 'border-gray-100 dark:border-gray-800 hover:border-blue-300 dark:hover:border-blue-700 bg-white dark:bg-gray-900 hover:shadow-lg hover:shadow-blue-500/5'">
        <div class="relative flex items-center gap-3">
            <Checkbox :checked="selected"
                class="h-5 w-5 rounded-md border-gray-300 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600 transition-transform duration-200"
                :class="selected ? 'scale-110' : 'group-hover:scale-110'" @update:checked="emit('toggle', param.id)" />
        </div>

        <div class="ml-4 flex-1">
            <div class="text-sm font-bold transition-colors duration-300"
                :class="selected ? 'text-blue-700 dark:text-blue-300' : 'text-gray-700 dark:text-gray-200 group-hover:text-blue-600'">
                {{ param.name_en }} ({{ param.name_km }})
            </div>
            <div class="mt-1.5 flex items-center gap-2">
                <Badge variant="outline" class="text-[10px] py-0 h-4 border-gray-200 transition-colors"
                    :class="selected ? 'bg-blue-100/50 border-blue-200 text-blue-600' : 'text-gray-500'">
                    {{ param.public_service_code }}
                </Badge>
                <span class="text-[10px] flex items-center gap-1 transition-colors"
                    :class="selected ? 'text-blue-500/80' : 'text-gray-400'">
                    <Clock class="w-3.5 h-3.5" /> {{ param.process_time }} {{ t('testParameter.process_time_unit') ||
                        'days' }}
                </span>
            </div>
        </div>
        <div class="ml-auto flex flex-col items-end gap-1">
            <div class="text-base font-black tracking-tight transition-colors"
                :class="selected ? 'text-blue-700 dark:text-blue-300' : 'text-blue-600 dark:text-blue-400'">
                {{ param.price.toLocaleString() }} ៛
            </div>
        </div>
    </label>
</template>

<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Clock } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'

defineProps<{
    param: any
    index: number
    selected: boolean
}>()

const emit = defineEmits<{
    (e: 'toggle', id: number): void
}>()

const { t } = useI18n()
</script>
