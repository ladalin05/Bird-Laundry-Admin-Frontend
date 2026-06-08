<template>
    <TableHeader>
        <TableRow class="bg-gray-50/80 dark:bg-gray-800/80 border-b">
            <TableHead v-for="(header, idx) in (readonly ? headers.slice(0, -1) : headers)" :key="idx" :class="['text-sm font-semibold', header.class]">
                {{ header.label }}
            </TableHead>
        </TableRow>
    </TableHeader>
</template>

<script setup lang="ts">
import { TableHeader, TableRow, TableHead } from '@/components/ui/table'

defineProps<{
    headers: { label: string, class?: string }[]
    readonly?: boolean
}>()
</script>
