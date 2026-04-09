<script setup lang="ts">
/**
 * Main Application Component
 * 
 * This is the root component for the Webhook Tester application.
 * Integrates all composables and components to provide the complete user flow:
 * - Create endpoint → Receive webhook → View detail
 * 
 * @validates Requirements 1.1, 3.2, 4.2, 8.6
 */

import { watch, onMounted, computed } from 'vue';
import AppLayout from './components/AppLayout.vue';
import EndpointList from './components/EndpointList.vue';
import RequestList from './components/RequestList.vue';
import RequestDetail from './components/RequestDetail.vue';
import { useEndpoints } from './composables/useEndpoints';
import { useRequests } from './composables/useRequests';
import { useWebSocket } from './composables/useWebSocket';
import type { CapturedRequest, NewRequestEvent, EndpointDeletedEvent } from './types';

// Initialize composables
const {
    endpoints,
    currentEndpoint,
    isLoading: isEndpointsLoading,
    createEndpoint,
    incrementRequestCount,
} = useEndpoints();

const {
    selectedRequest,
    isLoading: isRequestsLoading,
    addRequest,
    clearRequests,
    fetchRequests,
} = useRequests();

const {
    subscribe,
    unsubscribe,
    connect,
} = useWebSocket();

// Computed states for UI
const showWelcomeState = computed(() => {
    return !currentEndpoint.value && endpoints.value.length === 0 && !isEndpointsLoading.value;
});

const showNoEndpointSelected = computed(() => {
    return !currentEndpoint.value && endpoints.value.length > 0;
});

const showRequestsPanel = computed(() => {
    return currentEndpoint.value !== null;
});

const isLoadingAny = computed(() => {
    return isEndpointsLoading.value || isRequestsLoading.value;
});

// Handle WebSocket events
function handleWebSocketEvent(data: NewRequestEvent | EndpointDeletedEvent): void {
    if (data.type === 'new_request') {
        const event = data as NewRequestEvent;
        // Add request to the list if it's for the current endpoint
        if (currentEndpoint.value?.uuid === event.endpointUuid) {
            addRequest(event.request);
        }
        // Increment request count for the endpoint
        incrementRequestCount(event.endpointUuid);
    } else if (data.type === 'endpoint_deleted') {
        // Handle endpoint deletion - the EndpointList component handles this
        console.log('Endpoint deleted:', data.endpointUuid);
    }
}

// Subscribe to WebSocket channel when endpoint changes
watch(currentEndpoint, (newEndpoint, oldEndpoint) => {
    // Unsubscribe from old endpoint channel
    if (oldEndpoint) {
        unsubscribe(`endpoint.${oldEndpoint.uuid}`);
    }
    
    // Clear requests when switching endpoints
    clearRequests();
    
    // Subscribe to new endpoint channel and fetch requests
    if (newEndpoint) {
        subscribe(`endpoint.${newEndpoint.uuid}`, handleWebSocketEvent);
        // Fetch requests for the new endpoint
        fetchRequests(newEndpoint.uuid).catch(err => {
            console.error('Failed to fetch requests:', err);
        });
    }
});

// Handle request selection from RequestList
function handleRequestSelect(request: CapturedRequest): void {
    // The useRequests composable handles the selection
    console.log('Request selected:', request.id);
}

// Handle create endpoint from welcome state
async function handleCreateEndpoint(): Promise<void> {
    try {
        await createEndpoint();
    } catch (err) {
        console.error('Failed to create endpoint:', err);
    }
}

// Initialize WebSocket connection on mount
onMounted(() => {
    connect();
});
</script>

<template>
    <AppLayout>
        <template #sidebar>
            <div class="flex flex-col h-full">
                <!-- Endpoints Section -->
                <div class="flex-shrink-0">
                    <div class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                        Endpoints
                    </div>
                    <EndpointList />
                </div>
                
                <!-- Requests Section (shown when endpoint is selected) -->
                <div 
                    v-if="showRequestsPanel"
                    class="flex-1 mt-6 pt-6 border-t border-gray-200 dark:border-dark-700 min-h-0"
                >
                    <div class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                        Requests
                    </div>
                    <RequestList
                        :endpoint-uuid="currentEndpoint?.uuid"
                        @select="handleRequestSelect"
                    />
                </div>
            </div>
        </template>

        <!-- Main Content Area -->
        
        <!-- Welcome State: No endpoints exist -->
        <div 
            v-if="showWelcomeState"
            class="flex items-center justify-center h-full"
        >
            <div class="text-center max-w-md px-4">
                <!-- Welcome Icon -->
                <div class="w-20 h-20 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg 
                        class="w-10 h-10 text-primary-600 dark:text-primary-400" 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                    >
                        <path 
                            stroke-linecap="round" 
                            stroke-linejoin="round" 
                            stroke-width="2" 
                            d="M13 10V3L4 14h7v7l9-11h-7z" 
                        />
                    </svg>
                </div>
                
                <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                    Welcome to Webhook Tester
                </h2>
                <p class="text-gray-600 dark:text-gray-400 mb-6">
                    Generate unique URLs to capture and inspect HTTP requests in real-time.
                    Perfect for debugging webhooks and API integrations.
                </p>
                
                <!-- Feature highlights -->
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 text-left">
                    <div class="flex items-start space-x-3">
                        <div class="flex-shrink-0 w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                            <svg class="w-4 h-4 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                            </svg>
                        </div>
                        <div>
                            <h3 class="text-sm font-medium text-gray-900 dark:text-white">Unique URLs</h3>
                            <p class="text-xs text-gray-500 dark:text-gray-400">Generate instant webhook endpoints</p>
                        </div>
                    </div>
                    <div class="flex items-start space-x-3">
                        <div class="flex-shrink-0 w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                            <svg class="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                        <div>
                            <h3 class="text-sm font-medium text-gray-900 dark:text-white">Real-time</h3>
                            <p class="text-xs text-gray-500 dark:text-gray-400">See requests as they arrive</p>
                        </div>
                    </div>
                    <div class="flex items-start space-x-3">
                        <div class="flex-shrink-0 w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                            <svg class="w-4 h-4 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                        </div>
                        <div>
                            <h3 class="text-sm font-medium text-gray-900 dark:text-white">Full Details</h3>
                            <p class="text-xs text-gray-500 dark:text-gray-400">Headers, body, files & more</p>
                        </div>
                    </div>
                </div>
                
                <!-- Create button -->
                <button 
                    class="btn-primary inline-flex items-center space-x-2"
                    :disabled="isLoadingAny"
                    @click="handleCreateEndpoint"
                >
                    <svg 
                        v-if="isLoadingAny"
                        class="animate-spin -ml-1 mr-2 h-4 w-4" 
                        fill="none" 
                        viewBox="0 0 24 24"
                    >
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <svg 
                        v-else
                        class="w-5 h-5" 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                    >
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                    </svg>
                    <span>{{ isLoadingAny ? 'Creating...' : 'Create Your First Endpoint' }}</span>
                </button>
            </div>
        </div>
        
        <!-- No Endpoint Selected State -->
        <div 
            v-else-if="showNoEndpointSelected"
            class="flex items-center justify-center h-full"
        >
            <div class="text-center px-4">
                <svg
                    class="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="1.5"
                        d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                    />
                </svg>
                <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    Select an Endpoint
                </h3>
                <p class="text-sm text-gray-500 dark:text-gray-400">
                    Choose an endpoint from the sidebar to view its captured requests.
                </p>
            </div>
        </div>
        
        <!-- Request Detail View -->
        <RequestDetail 
            v-else
            :request="selectedRequest"
        />
    </AppLayout>
</template>
