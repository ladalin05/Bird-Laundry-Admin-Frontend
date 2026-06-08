<script setup lang="ts">
import { ref } from 'vue'
import { api } from '@/utils/api'
import { Button } from '@/components/ui/button'
import LayoutShell from '@/components/layout/Shell.vue'
import ContentCard from '@/components/ContentCard.vue'

import { useToast } from '@/composables/useToast'

const loading = ref(false)
const { success, error, info, warning } = useToast()

const triggerSuccess = () => success('Success!', 'The action was completed successfully.')
const triggerInfo = () => info('Information', 'This is some useful information for you.')
const triggerWarning = () => warning('Caution', 'Please be careful with this action.')
const triggerManualError = () => error('Error!', 'Something went wrong manually.')

const trigger404 = async () => {
    loading.value = true
    try {
        await api.get('/non-existent-endpoint')
    } catch (err) {
        console.log('Caught 404 error locally (expected):', err)
    } finally {
        loading.value = false
    }
}

const trigger500 = async () => {
    loading.value = true
    try {
        // Assuming we can trigger a 500 somehow, or just another error
        await api.post('/api/auth/login', { invalid: 'data' })
    } catch (err) {
        console.log('Caught local error (expected):', err)
    } finally {
        loading.value = false
    }
}

const triggerPublic404 = async () => {
    loading.value = true
    try {
        await api.public.get('/public-non-existent')
    } catch (err) {
        console.log('Caught public 404 error locally (expected):', err)
    } finally {
        loading.value = false
    }
}
</script>

<template>
  <LayoutShell>
    <template #header-details>
        <div class="flex items-center justify-between px-6 py-4 bg-background border-b">
            <h1 class="text-2xl font-semibold">Toast Test Page</h1>
        </div>
    </template>

    <div class="p-6 max-w-2xl mx-auto space-y-6">
        <ContentCard class="p-6">
            <h2 class="text-lg font-medium mb-4">Manual Toast Modes</h2>
            <p class="text-muted-foreground mb-6">
                Test the various visual styles and icons for different notification types.
            </p>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button @click="triggerSuccess" class="bg-green-600 hover:bg-green-700 text-white border-none">
                    Trigger Success
                </Button>
                
                <Button @click="triggerInfo" class="bg-blue-600 hover:bg-blue-700 text-white border-none">
                    Trigger Info
                </Button>
                
                <Button @click="triggerWarning" class="bg-yellow-600 hover:bg-yellow-700 text-white border-none">
                    Trigger Warning
                </Button>
                
                <Button @click="triggerManualError" variant="destructive">
                    Trigger Manual Error
                </Button>
            </div>
        </ContentCard>

        <ContentCard class="p-6">
            <h2 class="text-lg font-medium mb-4">API Error Stress Test</h2>
            <p class="text-muted-foreground mb-6">
                Click the buttons below to trigger deliberate API errors. 
                They should all trigger a global error toast in the bottom-right corner.
            </p>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button @click="trigger404" variant="destructive" :disabled="loading" class="w-full">
                    Trigger 404 (Private API)
                </Button>
                
                <Button @click="triggerPublic404" variant="outline" :disabled="loading" class="w-full">
                    Trigger 404 (Public API)
                </Button>
                
                <Button @click="trigger500" variant="secondary" :disabled="loading" class="md:col-span-2 w-full">
                    Trigger Login Error
                </Button>
            </div>
        </ContentCard>

        <ContentCard class="p-6">
            <h2 class="text-lg font-medium mb-4">Instructions</h2>
            <ul class="list-disc list-inside space-y-2 text-sm text-muted-foreground">
                <li>A red toast should appear at the top right.</li>
                <li>The toast should contain the status code and error message.</li>
                <li>Errors are still caught locally in the code (checked via console).</li>
            </ul>
        </ContentCard>
    </div>
  </LayoutShell>
</template>
