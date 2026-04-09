<script setup lang="ts">
/**
 * EndpointList Component
 * 
 * Container component that displays a list of webhook endpoints.
 * Includes the create button and handles endpoint selection/deletion.
 * 
 * @validates Requirements 1.2, 1.3, 6.1, 6.4
 */

import { computed, onMounted } from 'vue';
import { useEndpoints } from '../composables/useEndpoints';
import EndpointItem from './EndpointItem.vue';
import CreateEndpointButton from './CreateEndpointButton.vue';

const {
    endpoints,
    currentEndpoint,
    isLoading,
    error,
    fetchEndpoints,
    selectEndpoint,
    deleteEndpoint,
    clearError,
} = useEndpoints();

/** Whether the list is empty */
const isEmpty = computed(() => endpoints.value.length === 0);

/** Handle endpoint selection */
function handleSelect(uuid: string): void {
    selectEndpoint(uuid);
}

/** Handle endpoint deletion with confirmation */
async function handleDelete(uuid: string): Promise<void> {
    const endpoint = endpoints.value.find(e => e.uuid === uuid);
    if (!endpoint) return;
    
    const confirmed = window.confirm(
        `Are you sure you want to delete this endpoint?\n\nUUID: ${endpoint.uuid.substring(0, 8)}...\n\nThis will also delete all captured requests.`
    );
    
    if (confirmed) {
        try {
            await deleteEndpoint(uuid);
        } catch (err) {
            // Error is handled by the composable
            console.error('Failed to delete endpoint:', err);
        }
    }
}

/** Handle successful copy */
function handleCopied(uuid: string): void {
    // Could show a toast notification here
    console.log(`Copied URL for endpoint ${uuid}`);
}

/** Handle new endpoint creation */
function handleCreated(uuid: string): void {
    // Could show a toast notification here
    console.log(`Created new endpoint ${uuid}`);
}

/** Handle creation error */
function handleCreateError(err: Error): void {
    console.error('Failed to create endpoint:', err);
}

// Fetch endpoints on mount
onMounted(async () => {
    try {
        await fetchEndpoints();
    } catch (err) {
        console.error('Failed to fetch endpoints:', err);
    }
});
</script>

<template>
    <div class="flex flex-col h-full">
        <!-- Header with create button -->
        <div class="flex-shrink-0 mb-4">
            <CreateEndpointButton
                @created="handleCreated"
                @error="handleCreateError"
            />
        </div>
        
        <!-- Error message -->
        <div
            v-if="error"
            class="flex-shrink-0 mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800"
        >
            <div class="flex items-start space-x-2">
                <svg
                    class="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                >
                    <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                </svg>
                <div class="flex-1">
                    <p class="text-sm text-red-700 dark:text-red-300">{{ error }}</p>
                    <button
                        type="button"
                        class="mt-1 text-xs text-red-600 dark:text-red-400 hover:underline"
                        @click="clearError"
                    >
                        Dismiss
                    </button>
                </div>
            </div>
        </div>
        
        <!-- Loading state -->
        <div
            v-if="isLoading && isEmpty"
            class="flex-1 flex items-center justify-center"
        >
            <div class="text-center">
                <svg
                    class="animate-spin h-8 w-8 text-primary-600 mx-auto mb-3"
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
                <p class="text-sm text-gray-500 dark:text-gray-400">Loading endpoints...</p>
            </div>
        </div>
        
        <!-- Empty state -->
        <div
            v-else-if="isEmpty"
            class="flex-1 flex items-center justify-center"
        >
            <div class="text-center px-4">
                <svg
                    class="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                >
                    <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="1.5"
                        d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                    />
                </svg>
                <h3 class="text-sm font-medium text-gray-900 dark:text-white mb-1">
                    No endpoints yet
                </h3>
                <p class="text-sm text-gray-500 dark:text-gray-400">
                    Create your first endpoint to start capturing webhooks.
                </p>
            </div>
        </div>
        
        <!-- Endpoint list -->
        <div
            v-else
            class="flex-1 overflow-y-auto space-y-2 -mx-1 px-1"
        >
            <EndpointItem
                v-for="endpoint in endpoints"
                :key="endpoint.uuid"
                :endpoint="endpoint"
                :is-selected="currentEndpoint?.uuid === endpoint.uuid"
                @select="handleSelect"
                @delete="handleDelete"
                @copied="handleCopied"
            />
        </div>
        
        <!-- Footer with endpoint count -->
        <div
            v-if="!isEmpty"
            class="flex-shrink-0 mt-4 pt-3 border-t border-gray-200 dark:border-dark-700"
        >
            <p class="text-xs text-gray-500 dark:text-gray-400 text-center">
                {{ endpoints.length }} {{ endpoints.length === 1 ? 'endpoint' : 'endpoints' }}
            </p>
        </div>
    </div>
</template>
