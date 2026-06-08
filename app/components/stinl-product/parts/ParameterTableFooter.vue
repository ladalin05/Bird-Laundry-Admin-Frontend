<template>
    <TableRow v-if="totalPrice > 0"
        class="bg-blue-50/5 dark:bg-blue-900/5 border-t-2 border-gray-100 dark:border-gray-800">
        <TableCell></TableCell>
        <TableCell></TableCell>
        <TableCell></TableCell>
        <TableCell></TableCell>
        <TableCell></TableCell>
        <TableCell></TableCell>
        <TableCell><span class="text-md font-bold text-gray-400">{{ t('common.total_price') }}</span>
        </TableCell>
        <TableCell>
            <div class="text-md text-right font-black text-blue-600 dark:text-blue-400">
                {{ totalPrice.toLocaleString() }}
                <span class="text-md font-bold text-gray-400">៛</span>
            </div>
        </TableCell>
        <!-- Status column placeholder -->
        <TableCell></TableCell>
        <!-- Actions column placeholder (if not readonly, handled by alignment) -->
        <TableCell v-if="!readonly"></TableCell>
    </TableRow>
</template>

<script setup lang="ts">
import { TableCell } from '@/components/ui/table'
import { useI18n } from 'vue-i18n'

defineProps<{
    totalPrice: number
    readonly?: boolean
}>()

const { t } = useI18n()
</script>
