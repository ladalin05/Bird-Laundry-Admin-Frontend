<template>
    <div class="border rounded-xl shadow-sm bg-white dark:bg-gray-900 border-gray-200/60 overflow-hidden">
        <!-- Modular Header -->
        <ParameterTableHeader :title="title" :has-rows="rows.length > 0" :readonly="readonly" @clear="clearAll" />

        <div class="overflow-x-auto">
            <Table>
                <!-- Modular Table Head -->
                <ParameterTableHead :headers="tableHeaders" :readonly="readonly" />

                <TableBody>
                    <!-- Modular Row -->
                    <ParameterTableRow v-for="(row, index) in rows" :key="index" :index="index"
                        v-model:parameter-id="row.parameterId" v-model:standard-text="row.standard_text"
                        v-model:comparison-operator="row.comparison_operator" v-model:start-value="row.start_value"
                        v-model:end-value="row.end_value" v-model:unit-id="row.unit_id" v-model:status="row.status"
                        :standard-units="standardUnits" :options="getAvailableOptions(index)"
                        :all-parameters="allParameters" :readonly="readonly" @remove="removeRow(index)"
                        @update:parameter-id="syncToParent" @update:standard-text="syncToParent"
                        @update:comparison-operator="syncToParent" @update:start-value="syncToParent"
                        @update:end-value="syncToParent" @update:unit-id="syncToParent"
                        @update:status="syncToParent" />

                    <!-- Modular Footer (Grand Total) -->
                    <ParameterTableFooter :total-price="totalPrice" :readonly="readonly" />

                    <!-- Add Product Button Room -->
                    <TableRow v-if="!readonly" class="hover:bg-transparent">
                        <TableCell colspan="10" class="p-6 w-full">
                            <button type="button" @click="addRow"
                                class="w-full py-4 border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-xl flex items-center justify-center gap-2 text-gray-400 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50/30 transition-all group font-bold tracking-tight text-sm">
                                <Plus class="w-5 h-5 transition-transform group-hover:scale-110" />
                                {{ t('common.add_parameter') }}
                            </button>
                        </TableCell>
                    </TableRow>
                </TableBody>
            </Table>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { Table, TableBody, TableRow, TableCell } from '@/components/ui/table'
import { Plus } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'

// New modular parts
import ParameterTableHeader from './ParameterTableHeader.vue'
import ParameterTableHead from './ParameterTableHead.vue'
import ParameterTableRow from './ParameterTableRow.vue'
import ParameterTableFooter from './ParameterTableFooter.vue'

const props = defineProps<{
    modelValue: any[]
    allParameters: any[]
    title: string
    standardUnits?: any[]
    readonly?: boolean
}>()

const emit = defineEmits<{
    (e: 'update:modelValue', value: any[]): void
}>()

const { t } = useI18n()

// New headers prop
const tableHeaders = computed(() => [
    { label: '#', class: 'min-w-auto max-w-auto text-center' },
    { label: t('stinlProduct.parameters'), class: 'min-w-[250px] max-w-[300px]' },
    { label: 'Standard', class: 'min-w-auto max-w-auto' },
    { label: 'Start Value', class: 'min-w-auto max-w-auto' },
    { label: 'Operator', class: 'min-w-auto max-w-auto' },
    { label: 'End Value', class: 'min-w-auto max-w-auto' },
    { label: 'Unit', class: 'min-w-auto max-w-auto' },
    { label: t('stinlProduct.unit_price'), class: 'min-w-auto max-w-auto text-right' },
    { label: t('common.status'), class: 'min-w-auto max-w-auto text-center' },
    { label: t('common.actions'), class: 'min-w-auto max-w-auto text-center' }
])

// Local state for rows to allow for "unselected" rows
interface TableRowState {
    parameterId: string | null
    standard_text: string
    comparison_operator: string
    start_value: number | null
    end_value: number | null
    unit_id: number | null
    status: number
}

const rows = ref<TableRowState[]>([])

// Initialize rows from modelValue
const initializeRows = () => {
    if (props.modelValue && props.modelValue.length > 0) {
        // Map existing objects
        rows.value = props.modelValue.map(item => ({
            parameterId: item.parameter_hash || null,
            standard_text: item.standard_text || '',
            comparison_operator: item.comparison_operator || '',
            start_value: item.start_value || null,
            end_value: item.end_value || null,
            unit_id: item.unit_id || null,
            status: item.status ?? 1
        }))
    } else {
        // initialization empty
        rows.value = []
    }
}

onMounted(() => {
    initializeRows()
})

// Watch for external changes to modelValue (e.g. after fetch)
watch(() => props.modelValue, (newVal) => {
    if (newVal && newVal.length > 0) {
        // Check if current rows match incoming hashes
        const currentHashes = rows.value.filter(r => r.parameterId).map(r => r.parameterId).join(',')
        const incomingHashes = newVal.map(i => i.parameter_hash).join(',')
        
        if (currentHashes !== incomingHashes) {
            initializeRows()
        }
    }
}, { deep: true })

const parameterOptions = computed(() => {
    return props.allParameters.map((p) => ({
        label: `${p.name_en} - ${p.name_km}`,
        value: p.hash // Ensure this is a string
    }))
})

const getParamById = (hash: string | null) => {
    if (!hash) return null
    return props.allParameters.find(p => p.hash === hash)
}

const getAvailableOptions = (currentIndex: number) => {
    // 1. Get hashes selected in OTHER rows
    const otherSelectedHashes = rows.value
        .filter((_, idx) => idx !== currentIndex)
        .map(r => r.parameterId)
        .filter(Boolean)

    // 2. Filter out those hashes from the full options list
    return parameterOptions.value.filter(opt => !otherSelectedHashes.includes(opt.value))
}

const addRow = () => {
    rows.value.push({ parameterId: null, standard_text: '', comparison_operator: '', start_value: null, end_value: null, unit_id: null, status: 1 })
}

const removeRow = (index: number) => {
    rows.value.splice(index, 1)
    syncToParent()
}

const clearAll = () => {
    rows.value = []
    syncToParent()
}

const syncToParent = () => {
    // Filter out rows without parameters selected
    const validRows = rows.value.filter(r => r.parameterId).map(r => ({
        parameter_hash: r.parameterId,
        standard_text: r.standard_text,
        comparison_operator: r.comparison_operator,
        start_value: r.start_value,
        end_value: r.end_value,
        unit_id: r.unit_id,
        status: r.status
    }))
    emit('update:modelValue', validRows)
}

const totalPrice = computed(() => {
    return rows.value.reduce((sum, row) => {
        const param = getParamById(row.parameterId)
        return sum + (param?.price || 0)
    }, 0)
})
</script>
