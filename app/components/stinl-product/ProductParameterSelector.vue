<template>
    <ParameterTable :model-value="modelValue" :all-parameters="displayedParameters"
        :title="title || t('stinlProduct.parameters')" :standard-units="standardUnits"
        :readonly="readonly" :header-class="headerClass" @update:model-value="emit('update:modelValue', $event)" />
</template>

<script setup lang="ts">
import { computed, onMounted, type HTMLAttributes } from 'vue'
import { useI18n } from 'vue-i18n'
import { useTestParameterStore } from '@/stores/test-parameter'
import ParameterTable from './parts/ParameterTable.vue'

const props = defineProps<{
    modelValue: any[]
    planTypeId: number
    productTypeHash: string | undefined
    title?: string
    standardUnits?: any[]
    readonly?: boolean
    headerClass?: HTMLAttributes['class']
}>()

const emit = defineEmits<{
    (e: 'update:modelValue', value: any[]): void
}>()

const { t } = useI18n()
const testParameterStore = useTestParameterStore()

const allParameters = computed(() => {
    // 1. Get all active parameters
    const params = testParameterStore.allTestParameters.filter(p => p.status === 1)

    // 2. ESSENTIAL: Ensure parameters already in modelValue are included
    // even if they were filtered out (e.g. they belong to a different test type or are inactive)
    const selectedHashes = props.modelValue
        .filter(item => item && item.parameter_hash)
        .map(item => item.parameter_hash)

    if (selectedHashes.length > 0) {
        selectedHashes.forEach(hash => {
            const alreadyIncluded = params.some(p => p.hash === hash)
            if (!alreadyIncluded) {
                const foundInStore = testParameterStore.allTestParameters.find(p => p.hash === hash)
                if (foundInStore) {
                    params.push(foundInStore)
                }
            }
        })
    }

    return params
})

// Display parameters - use all filtered parameters instead of limiting to 20
const displayedParameters = computed(() => allParameters.value)

onMounted(async () => {
    if (testParameterStore.allTestParameters.length === 0) {
        await testParameterStore.fetchTestParameters({ limit: 1000 })
    }
})
</script>

<style scoped>
/* Cleaning up unused styles */
</style>
