<script setup lang="ts">
/**
 * CreateEndpointButton Component
 * 
 * Button to create a new webhook endpoint.
 * Shows loading state during creation and handles errors.
 * 
 * @validates Requirements 1.1, 1.5
 */

import { ref } from 'vue';
import { useEndpoints } from '../composables/useEndpoints';

interface Props {
    /** Whether to show the full button or just an icon */
    variant?: 'full' | 'icon';
}

withDefaults(defineProps<Props>(), {
    variant: 'full',
});

const emit = defineEmits<{
    /** Emitted when a new endpoint is created */
    (e: 'created', uuid: string): void;
    /** Emitted when creation fails */
    (e: 'error', error: Error): void;
}>();

const { createEndpoint, isLoading } = useEndpoints();
const isCreating = ref(false);

async function handleCreate(): Promise<void> {
    if (isCreating.value) return;
    
    isCreating.value = true;
    
    try {
        const endpoint = await createEndpoint();
        emit('created', endpoint.uuid);
    } catch (err) {
        emit('error', err instanceof Error ? err : new Error('Failed to create endpoint'));
    } finally {
        isCreating.value = false;
    }
}
</script>

<template>
    <!-- Full button variant -->
    <button
        v-if="variant === 'full'"
        type="button"
        class="btn-primary w-full"
        :disabled="isCreating || isLoading"
        @click="handleCreate"
    >
        <!-- Loading spinner -->
        <svg
            v-if="isCreating"
            class="animate-spin -ml-1 mr-2 h-5 w-5 text-white"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
        >
            <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
            />
            <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
        </svg>
        
        <!-- Plus icon -->
        <svg
            v-else
            class="-ml-1 mr-2 h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
        >
            <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 4v16m8-8H4"
            />
        </svg>
        
        <span>{{ isCreating ? 'Creating...' : 'New Endpoint' }}</span>
    </button>
    
    <!-- Icon-only variant -->
    <button
        v-else
        type="button"
        class="btn-primary p-2 rounded-lg"
        :disabled="isCreating || isLoading"
        :aria-label="isCreating ? 'Creating endpoint...' : 'Create new endpoint'"
        :title="isCreating ? 'Creating endpoint...' : 'Create new endpoint'"
        @click="handleCreate"
    >
        <!-- Loading spinner -->
        <svg
            v-if="isCreating"
            class="animate-spin h-5 w-5 text-white"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
        >
            <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
            />
            <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
        </svg>
        
        <!-- Plus icon -->
        <svg
            v-else
            class="h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
        >
            <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 4v16m8-8H4"
            />
        </svg>
    </button>
</template>
