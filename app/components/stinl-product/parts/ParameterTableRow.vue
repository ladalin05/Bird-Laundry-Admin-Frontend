<template>
    <TableRow class="group transition-colors border-b last:border-0 hover:bg-gray-50/30 dark:hover:bg-gray-800/30">
        <TableCell class="text-center font-bold text-gray-500 text-[10px] font-mono whitespace-nowrap px-1">
            {{ index + 1 }}
        </TableCell>
        <TableCell class="p-3">
            <SearchSelect :model-value="parameterId" :options="options" :placeholder="t('stinlProduct.select_item')" :disabled="readonly"
                class="w-full border-gray-200 dark:border-gray-700 shadow-none focus:ring-2 focus:ring-blue-500/20"
                @update:model-value="val => emit('update:parameterId', val as string)" />
        </TableCell>
        <TableCell class="p-1 text-center">
            <!-- Read-only Standard Text Display -->
            <div
                class="h-8 w-full flex items-center justify-center px-2 bg-gray-50 dark:bg-gray-900/50 rounded border border-gray-100 dark:border-gray-800 text-xs font-medium text-gray-700 dark:text-gray-300 overflow-hidden text-ellipsis whitespace-nowrap">
                {{ computedStandardText || '-' }}
            </div>
        </TableCell>
        <TableCell class="p-1">
            <Input type="number" :model-value="startValue ?? undefined" placeholder="Start Value" :disabled="readonly"
                class="h-8 w-full text-center border-gray-200 dark:border-gray-700 text-xs"
                @update:model-value="val => emit('update:startValue', val ? Number(val) : null)" />
        </TableCell>
        <TableCell class="p-1">
            <Select :model-value="comparisonOperator" :disabled="readonly"
                @update:model-value="(val) => emit('update:comparisonOperator', val as string)">
                <SelectTrigger class="h-8 w-full text-xs">
                    <SelectValue placeholder="Op" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="<">&lt;</SelectItem>
                    <SelectItem value=">">&gt;</SelectItem>
                    <SelectItem value="<=">&le;</SelectItem>
                    <SelectItem value=">=">&ge;</SelectItem>
                    <SelectItem value="=">=</SelectItem>
                    <SelectItem value="-">Range (-)</SelectItem>
                    <SelectItem value="ND">ND</SelectItem>
                </SelectContent>
            </Select>
        </TableCell>
        <TableCell class="p-1">
            <Input type="number" :model-value="endValue ?? undefined" placeholder="End Value" :disabled="readonly"
                class="h-8 w-full text-center border-gray-200 dark:border-gray-700 text-xs"
                @update:model-value="val => emit('update:endValue', val ? Number(val) : null)" />
        </TableCell>
        <TableCell class="p-1">
            <Select :model-value="unitId?.toString() || 'no-unit'" :disabled="readonly"
                @update:model-value="(val) => emit('update:unitId', val === 'no-unit' ? null : Number(val))">
                <SelectTrigger class="h-8 w-full text-xs">
                    <SelectValue placeholder="-" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="no-unit">-</SelectItem>
                    <SelectItem v-for="u in standardUnits" :key="u.id" :value="u.id.toString()">
                        {{ u.symbol }}
                    </SelectItem>
                </SelectContent>
            </Select>
        </TableCell>
        <TableCell class="text-right font-bold text-gray-600 dark:text-gray-400 text-sm">
            {{ selectedParam?.price?.toLocaleString() || '0' }} <span class="text-md font-bold text-gray-400">៛</span>
        </TableCell>
        <TableCell class="p-1 text-center">
            <StatusBadge v-if="readonly" :status="status" />
            <Select v-else :model-value="status?.toString()" :disabled="readonly"
                @update:model-value="(val) => emit('update:status', Number(val))">
                <SelectTrigger class="h-8 w-full transition-all border-slate-200">
                    <Badge :variant="status === 1 ? 'success' : 'error'"
                        class="rounded-full px-2 py-0.5 text-xs font-semibold border-0 gap-1.5 pointer-events-none">
                        <CircleDashed class="w-3 h-3" />
                        {{ status === 1 ? t('common.active') : t('common.inactive') }}
                    </Badge>
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="1">
                        <Badge variant="success"
                            class="rounded-full px-2 py-0.5 text-xs font-semibold border-0 gap-1.5 pointer-events-none">
                            <CircleDashed class="w-3 h-3" />
                            {{ t('common.active') }}
                        </Badge>
                    </SelectItem>
                    <SelectItem value="0">
                        <Badge variant="error"
                            class="rounded-full px-2 py-0.5 text-xs font-semibold border-0 gap-1.5 pointer-events-none">
                            <CircleDashed class="w-3 h-3" />
                            {{ t('common.inactive') }}
                        </Badge>
                    </SelectItem>
                </SelectContent>
            </Select>
        </TableCell>
        <TableCell v-if="!readonly" class="text-center">
            <Button type="button" variant="ghost-destructive" size="icon"
                class="h-8 w-8 rounded-lg"
                @click="emit('remove')">
                <Trash2 class="w-4 h-4" />
            </Button>
        </TableCell>
    </TableRow>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { TableRow, TableCell } from '@/components/ui/table'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import SearchSelect from '@/components/ui/search-select/index.vue'
import StatusBadge from '@/components/ui/badge/StatusBadge.vue'
import { Trash2 } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'

const props = defineProps<{
    index: number
    parameterId: string | null
    standardText: string
    comparisonOperator: string
    startValue: number | null
    endValue: number | null
    unitId: number | null
    status: number
    options: { label: string, value: string }[]
    allParameters: any[]
    standardUnits?: any[]
    readonly?: boolean
}>()

const emit = defineEmits<{
    (e: 'update:parameterId', value: string): void
    (e: 'update:standardText', value: string): void
    (e: 'update:comparisonOperator', value: string): void
    (e: 'update:startValue', value: number | null): void
    (e: 'update:endValue', value: number | null): void
    (e: 'update:unitId', value: number | null): void
    (e: 'update:status', value: number): void
    (e: 'remove'): void
}>()

const { t } = useI18n()

const selectedParam = computed(() => {
    if (!props.parameterId) return null
    return props.allParameters.find(p => p.hash === props.parameterId)
})

const selectedUnit = computed(() => {
    if (!props.unitId || !props.standardUnits) return null
    return props.standardUnits.find(u => u.id === props.unitId)
})


const computedStandardText = computed(() => {
    const unit = selectedUnit.value?.symbol || ''
    const min = props.startValue
    const max = props.endValue
    const op = props.comparisonOperator

    if (op === 'ND') return `ND`

    const parts = []
    if (min !== null && min !== undefined) parts.push(min)
    if (op && op !== '') parts.push(op)
    if (max !== null && max !== undefined) parts.push(max)
    if (unit) parts.push(unit)

    return parts.join(' ')
})

// Watch for changes and emit the computed standard text
watch(computedStandardText, (newText) => {
    if (newText && newText !== props.standardText) {
        emit('update:standardText', newText)
    }
}, { immediate: true })

</script>
