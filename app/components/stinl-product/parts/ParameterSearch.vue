<template>
    <div class="px-4 py-3 bg-white dark:bg-gray-900 border-b relative group">
        <div class="relative">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input :value="modelValue" @input="updateValue" type="text" :placeholder="t('common.search')"
                class="w-full pl-10 pr-10 py-2 text-sm bg-gray-50 dark:bg-gray-800 border-transparent rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:bg-white dark:focus:bg-gray-800 outline-none transition-all border border-gray-100 dark:border-gray-700" />
            <button v-if="modelValue" @click="emit('update:modelValue', '')"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <X class="w-4 h-4" />
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { Search, X } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'

defineProps<{
    modelValue: string
}>()

const emit = defineEmits<{
    (e: 'update:modelValue', value: string): void
}>()

const { t } = useI18n()

const updateValue = (e: Event) => {
    emit('update:modelValue', (e.target as HTMLInputElement).value)
}
</script>
