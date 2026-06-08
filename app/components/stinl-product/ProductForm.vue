<template>
    <form @submit.prevent="handleSave" class="space-y-4">
        <!-- Top Section: Basic Info -->
        <FormCard :title="t('stinlProduct.basic_info')">
            <GridCol2>
                <FormField :label="t('common.name_kh')" :form="form" name="name_km" required :error="errors.name_km" />
                <FormField :label="t('common.name_en')" :form="form" name="name_en" required :error="errors.name_en" />
            </GridCol2>
            <GridCol2>
                <FormField v-if="isEdit" :label="t('stinlProduct.code')" :form="form" name="code" disabled />
                <FormSelect v-model="form.product_type_hash" :label="t('stinlProduct.product_type')"
                    :options="productTypeOptions" :placeholder="t('stinlProduct.select_product_type')"
                    :error="errors.product_type_id" required />
                <FormStatusSelect v-model="form.status" :label="t('common.status')" />
            </GridCol2>
        </FormCard>

        <div v-if="!internalLoading && !loading" class="space-y-4">
            <CollapsibleFormCard v-for="plan in activeTestPlans" :key="plan.id" :title="plan.name_en || plan.name_km"
                default-open header-class="plan-header-gradient"
                class="overflow-visible shadow-sm border-gray-200/60 transition-all duration-300">

                <div class="space-y-4 pt-4">
                    <div v-for="type in activeTestPlanTypes" :key="type.id" class="border-gray-100 dark:border-gray-700">
                        <ProductParameterSelector v-if="selectedParameters[`${plan.id}-${type.id}`]"
                            v-model="(selectedParameters[`${plan.id}-${type.id}`] as any[])" :plan-type-id="type.id"
                            :product-type-hash="form.product_type_hash" :title="type.name_en || type.name_km"
                            :standard-units="standardUnitStore.allStandardUnits" header-class="plan-header-gradient" />
                    </div>
                </div>
            </CollapsibleFormCard>

            <div v-if="activeTestPlans.length === 0"
                class="text-center py-8 bg-white dark:bg-gray-800 rounded-lg border border-dashed text-gray-500">
                {{ t('stinlProduct.no_parameters_available') }}
            </div>
        </div>
        
        <div v-if="internalLoading || loading" class="py-12">
            <Loading :message="t('common.loading')" variant="inline" />
        </div>

        <div class="flex justify-end gap-2">
            <Button type="button" variant="outline" @click="emit('cancel')">
                {{ t('common.cancel') }}
            </Button>
            <Button type="submit" :disabled="loading || internalLoading">
                {{ loading ? t('common.saving') : t('common.save') }}
            </Button>
        </div>
    </form>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useProductTypeStore } from '@/stores/product-type'
import { useTestPlanStore } from '@/stores/test-plan'
import { useTestPlanTypeStore } from '@/stores/test-plan-type'
import { useTestParameterStore } from '@/stores/test-parameter'
import { useTestTypeStore } from '@/stores/test-type'
import { useStandardUnitStore } from '@/stores/standard-unit'
import FormField from '@/components/form/FormField.vue'
import FormSelect from '@/components/form/FormSelect.vue'
import FormStatusSelect from '@/components/form/FormStatusSelect.vue'
import FormCard from '@/components/form/FormCard.vue'
import CollapsibleFormCard from '@/components/form/CollapsibleFormCard.vue'
import ProductParameterSelector from '@/components/stinl-product/ProductParameterSelector.vue'
import GridCol2 from '@/components/layout/GridCol2.vue'
import { Button } from '@/components/ui/button'
import Loading from '@/components/ui/loading/Loading.vue'
import type { TestPlan, TestPlanType, StinlProductStandard } from '@/types'

const props = defineProps<{
    initialData?: any
    isEdit?: boolean
    loading?: boolean
}>()

const emit = defineEmits<{
    (e: 'save', payload: any): void
    (e: 'cancel'): void
}>()

const { t } = useI18n()
const productTypeStore = useProductTypeStore()
const testPlanStore = useTestPlanStore()
const testPlanTypeStore = useTestPlanTypeStore()
const testParameterStore = useTestParameterStore()
const testTypeStore = useTestTypeStore()
const standardUnitStore = useStandardUnitStore()

const internalLoading = ref(true)
const form = ref({
    name_km: '',
    name_en: '',
    code: '',
    product_type_hash: '',
    status: 1
})

const errors = ref<Record<string, string>>({})
const selectedParameters = ref<Record<string, any[]>>({}) // { [planId-typeId]: [StandardObjects] }

// Initialize form from initialData
watch(() => props.initialData, (newData) => {
    if (newData) {
        form.value = {
            name_km: newData.name_km || '',
            name_en: newData.name_en || '',
            code: newData.code || '',
            product_type_hash: newData.product_type?.hash || 
                productTypeStore.allProductTypes.find(pt => pt.id === newData.product_type_id)?.hash || '',
            status: newData.status || 1
        }

        // Map standards to selectedParameters
        if (newData.stinl_product_standards) {
            const grouped: Record<string, any[]> = {}
            newData.stinl_product_standards.forEach((std: any) => {
                const key = `${std.plan_id}-${std.plan_type_id}`
                if (!grouped[key]) grouped[key] = []
                
                const param = std.stinl_test_parameter
                grouped[key].push({
                    parameter_hash: param?.hash || '',
                    unit_id: std.unit_id,
                    start_value: std.start_value,
                    end_value: std.end_value,
                    comparison_operator: std.comparison_operator,
                    standard_text: std.standard_text
                })
            })
            selectedParameters.value = grouped
        }
    }
}, { immediate: true })

// Fetch Data
onMounted(async () => {
    internalLoading.value = true
    try {
        await Promise.all([
            productTypeStore.fetchProductTypes(),
            testPlanStore.fetchTestPlans(),
            testPlanTypeStore.fetchTestPlanTypes(),
            testParameterStore.fetchTestParameters({ limit: 1000 }),
            testTypeStore.fetchTestTypes(),
            standardUnitStore.fetchStandardUnits(),
        ])
    } finally {
        internalLoading.value = false
    }
})

// Computed
const activeTestPlans = computed(() => testPlanStore.allTestPlans.filter((p: TestPlan) => p.status === 1))
const activeTestPlanTypes = computed(() => testPlanTypeStore.allTestPlanTypes.filter((p: TestPlanType) => p.status === 1))

const productTypeOptions = computed(() => productTypeStore.allProductTypes.map(pt => ({
    label: `${pt.name_en} (${pt.name_km})`,
    value: pt.hash
})))

// Initialize selectedParameters for all plan/type combos
watch([activeTestPlans, activeTestPlanTypes], ([plans, types]) => {
    if (plans && types) {
        plans.forEach(plan => {
            types.forEach(type => {
                const key = `${plan.id}-${type.id}`
                if (!selectedParameters.value[key]) {
                    selectedParameters.value[key] = []
                }
            })
        })
    }
}, { immediate: true, deep: true })

const handleSave = () => {
    errors.value = {}

    if (!form.value.name_km) errors.value.name_km = t('validation.required')
    if (!form.value.name_en) errors.value.name_en = t('validation.required')
    if (!form.value.product_type_hash) errors.value.product_type_id = t('validation.required')

    if (Object.keys(errors.value).length > 0) return

    const standards: StinlProductStandard[] = []
    for (const [key, items] of Object.entries(selectedParameters.value)) {
        const [planId, typeId] = key.split('-').map(Number)
        for (const item of items) {
            if (typeof item === 'object' && item.parameter_hash) {
                standards.push({
                    plan_id: planId!,
                    plan_type_id: typeId!,
                    parameter_hash: item.parameter_hash,
                    unit_id: item.unit_id,
                    start_value: item.start_value,
                    end_value: item.end_value,
                    comparison_operator: item.comparison_operator,
                    standard_text: item.standard_text
                })
            }
        }
    }

    emit('save', {
        ...form.value,
        product_type_hash: form.value.product_type_hash,
        standards: standards
    })
}
</script>
