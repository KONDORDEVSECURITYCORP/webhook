<script setup lang="ts">
/**
 * RequestList Component
 * 
 * Container component that displays a list of captured webhook requests.
 * Implements virtual scrolling for performance with large lists (50+ items).
 * Includes filtering and handles request selection.
 * 
 * @validates Requirements 4.1, 4.3, 4.5, 4.6
 */

import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import type { CapturedRequest } from '../types';
import { useRequests } from '../composables/useRequests';
import RequestItem from './RequestItem.vue';
import RequestFilterComponent from './RequestFilter.vue';

interface Props {
    /** UUID of the endpoint to show requests for */
    endpointUuid?: string | null;
}

const props = withDefaults(defineProps<Props>(), {
    endpointUuid: null,
});

const emit = defineEmits<{
    /** Emitted when a request is selected */
    (e: 'select', request: CapturedRequest): void;
}>();

const {
    filteredRequests,
    selectedRequest,
    isLoading,
    error,
    currentFilter,
    fetchRequests,
    selectRequest,
    clearFilter,
    clearError,
} = useRequests();

/** Track newly added request IDs for highlight animation */
const newRequestIds = ref<Set<string>>(new Set());

/** Virtual scroll state */
const scrollContainer = ref<HTMLElement | null>(null);
const scrollTop = ref(0);
const containerHeight = ref(0);

/** Item height for virtual scroll calculations (in pixels) */
const ITEM_HEIGHT = 76; // Approximate height of RequestItem
const BUFFER_ITEMS = 5; // Extra items to render above/below viewport

/** Whether the list is empty */
const isEmpty = computed(() => filteredRequests.value.length === 0);

/** Whether virtual scroll should be enabled (50+ items) */
const useVirtualScroll = computed(() => filteredRequests.value.length > 50);

/** Calculate visible range for virtual scroll */
const visibleRange = computed(() => {
    if (!useVirtualScroll.value) {
        return { start: 0, end: filteredRequests.value.length };
    }
    
    const start = Math.max(0, Math.floor(scrollTop.value / ITEM_HEIGHT) - BUFFER_ITEMS);
    const visibleCount = Math.ceil(containerHeight.value / ITEM_HEIGHT) + (BUFFER_ITEMS * 2);
    const end = Math.min(filteredRequests.value.length, start + visibleCount);
    
    return { start, end };
});

/** Get visible requests for rendering */
const visibleRequests = computed(() => {
    const { start, end } = visibleRange.value;
    return filteredRequests.value.slice(start, end);
});

/** Calculate total height for virtual scroll container */
const totalHeight = computed(() => {
    if (!useVirtualScroll.value) return 'auto';
    return `${filteredRequests.value.length * ITEM_HEIGHT}px`;
});

/** Calculate offset for visible items */
const offsetY = computed(() => {
    if (!useVirtualScroll.value) return 0;
    return visibleRange.value.start * ITEM_HEIGHT;
});

/** Handle scroll event for virtual scroll */
function handleScroll(event: Event): void {
    const target = event.target as HTMLElement;
    scrollTop.value = target.scrollTop;
}

/** Handle request selection */
function handleSelect(requestId: string): void {
    selectRequest(requestId);
    const request = filteredRequests.value.find(r => r.id === requestId);
    if (request) {
        emit('select', request);
    }
}

/** Handle filter clear */
function handleFilterClear(): void {
    clearFilter();
}

/** Check if a request is new (for highlight) */
function isNewRequest(requestId: string): boolean {
    return newRequestIds.value.has(requestId);
}

/** Watch for new requests to add highlight */
watch(filteredRequests, (newRequests, oldRequests) => {
    if (!oldRequests) return;
    
    const oldIds = new Set(oldRequests.map(r => r.id));
    const newIds = newRequests
        .filter(r => !oldIds.has(r.id))
        .map(r => r.id);
    
    if (newIds.length > 0) {
        newIds.forEach(id => newRequestIds.value.add(id));
        
        // Remove highlight after animation
        setTimeout(() => {
            newIds.forEach(id => newRequestIds.value.delete(id));
        }, 2000);
    }
}, { deep: true });

/** Fetch requests when endpoint changes */
watch(() => props.endpointUuid, async (uuid) => {
    if (uuid) {
        try {
            await fetchRequests(uuid);
        } catch (err) {
            console.error('Failed to fetch requests:', err);
        }
    }
}, { immediate: true });

/** Setup resize observer for container height */
let resizeObserver: ResizeObserver | null = null;

onMounted(() => {
    if (scrollContainer.value) {
        containerHeight.value = scrollContainer.value.clientHeight;
        
        resizeObserver = new ResizeObserver((entries) => {
            for (const entry of entries) {
                containerHeight.value = entry.contentRect.height;
            }
        });
        
        resizeObserver.observe(scrollContainer.value);
    }
});

onUnmounted(() => {
    if (resizeObserver) {
        resizeObserver.disconnect();
    }
});
</script>

<template>
    <div class="flex flex-col h-full">
        <!-- Filter section -->
        <div class="flex-shrink-0 mb-4">
            <RequestFilterComponent
                v-model="currentFilter"
                :disabled="isLoading"
                @clear="handleFilterClear"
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
                <p class="text-sm text-gray-500 dark:text-gray-400">Loading requests...</p>
            </div>
        </div>
        
        <!-- No endpoint selected state -->
        <div
            v-else-if="!endpointUuid"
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
                        d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                    />
                </svg>
                <h3 class="text-sm font-medium text-gray-900 dark:text-white mb-1">
                    No endpoint selected
                </h3>
                <p class="text-sm text-gray-500 dark:text-gray-400">
                    Select an endpoint to view its captured requests.
                </p>
            </div>
        </div>
        
        <!-- Empty state -->
        <div
            v-else-if="isEmpty && !isLoading"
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
                        d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                    />
                </svg>
                <h3 class="text-sm font-medium text-gray-900 dark:text-white mb-1">
                    {{ currentFilter.method || currentFilter.search ? 'No matching requests' : 'No requests yet' }}
                </h3>
                <p class="text-sm text-gray-500 dark:text-gray-400">
                    {{ currentFilter.method || currentFilter.search 
                        ? 'Try adjusting your filters.' 
                        : 'Send a webhook to this endpoint to see it here.' 
                    }}
                </p>
            </div>
        </div>
        
        <!-- Request list with virtual scroll -->
        <div
            v-else
            ref="scrollContainer"
            class="flex-1 overflow-y-auto -mx-1 px-1"
            @scroll="handleScroll"
        >
            <!-- Virtual scroll container -->
            <div
                :style="{ height: totalHeight, position: 'relative' }"
            >
                <div
                    :style="{ 
                        transform: `translateY(${offsetY}px)`,
                        position: useVirtualScroll ? 'absolute' : 'relative',
                        width: '100%'
                    }"
                    class="space-y-2"
                >
                    <RequestItem
                        v-for="request in visibleRequests"
                        :key="request.id"
                        :request="request"
                        :is-selected="selectedRequest?.id === request.id"
                        :is-new="isNewRequest(request.id)"
                        @select="handleSelect"
                    />
                </div>
            </div>
        </div>
        
        <!-- Footer with request count -->
        <div
            v-if="!isEmpty && endpointUuid"
            class="flex-shrink-0 mt-4 pt-3 border-t border-gray-200 dark:border-dark-700"
        >
            <p class="text-xs text-gray-500 dark:text-gray-400 text-center">
                <template v-if="currentFilter.method || currentFilter.search">
                    {{ filteredRequests.length }} of {{ filteredRequests.length }} requests
                </template>
                <template v-else>
                    {{ filteredRequests.length }} {{ filteredRequests.length === 1 ? 'request' : 'requests' }}
                </template>
            </p>
        </div>
    </div>
</template>
