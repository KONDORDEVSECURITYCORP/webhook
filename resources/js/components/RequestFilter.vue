<script setup lang="ts">
/**
 * RequestFilter Component
 * 
 * Provides filtering controls for the request list including
 * HTTP method filter and text search.
 * 
 * @validates Requirements 4.6
 */

import { ref, watch, computed } from 'vue';
import type { HttpMethod, RequestFilter } from '../types';

interface Props {
    /** Current filter state */
    modelValue: RequestFilter;
    /** Whether filtering is disabled (e.g., during loading) */
    disabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
    disabled: false,
});

const emit = defineEmits<{
    /** Emitted when filter changes */
    (e: 'update:modelValue', filter: RequestFilter): void;
    /** Emitted when filter is cleared */
    (e: 'clear'): void;
}>();

/** Available HTTP methods for filtering */
const httpMethods: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];

/** Local state for search input (debounced) */
const searchInput = ref(props.modelValue.search || '');

/** Local state for method filter */
const selectedMethod = ref<HttpMethod | null>(props.modelValue.method || null);

/** Whether any filter is active */
const hasActiveFilter = computed(() => {
    return !!selectedMethod.value || !!searchInput.value.trim();
});

/** Get badge class for method button */
function getMethodButtonClass(method: HttpMethod): string {
    const isSelected = selectedMethod.value === method;
    const baseClasses = 'px-2 py-1 rounded text-xs font-bold uppercase tracking-wide transition-all duration-200';
    
    if (isSelected) {
        const methodClasses: Record<HttpMethod, string> = {
            GET: 'badge-http-get ring-2 ring-http-get/50',
            POST: 'badge-http-post ring-2 ring-http-post/50',
            PUT: 'badge-http-put ring-2 ring-http-put/50',
            PATCH: 'badge-http-patch ring-2 ring-http-patch/50',
            DELETE: 'badge-http-delete ring-2 ring-http-delete/50',
            HEAD: 'badge-http-head ring-2 ring-http-head/50',
            OPTIONS: 'badge-http-options ring-2 ring-http-options/50',
        };
        return `${baseClasses} ${methodClasses[method]}`;
    }
    
    return `${baseClasses} bg-gray-100 dark:bg-dark-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-dark-600`;
}

/** Handle method button click */
function toggleMethod(method: HttpMethod): void {
    if (selectedMethod.value === method) {
        selectedMethod.value = null;
    } else {
        selectedMethod.value = method;
    }
    emitFilter();
}

/** Emit the current filter state */
function emitFilter(): void {
    emit('update:modelValue', {
        method: selectedMethod.value,
        search: searchInput.value.trim() || undefined,
    });
}

/** Clear all filters */
function clearFilters(): void {
    searchInput.value = '';
    selectedMethod.value = null;
    emit('clear');
}

/** Debounce search input */
let searchTimeout: ReturnType<typeof setTimeout> | null = null;

watch(searchInput, () => {
    if (searchTimeout) {
        clearTimeout(searchTimeout);
    }
    searchTimeout = setTimeout(() => {
        emitFilter();
    }, 300);
});

/** Sync with external changes to modelValue */
watch(() => props.modelValue, (newValue) => {
    if (newValue.search !== searchInput.value) {
        searchInput.value = newValue.search || '';
    }
    if (newValue.method !== selectedMethod.value) {
        selectedMethod.value = newValue.method || null;
    }
}, { deep: true });
</script>

<template>
    <div class="space-y-3">
        <!-- Search input -->
        <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg
                    class="h-4 w-4 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                >
                    <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                </svg>
            </div>
            <input
                v-model="searchInput"
                type="text"
                class="input pl-10 pr-10"
                placeholder="Search path or body..."
                :disabled="disabled"
                aria-label="Search requests"
            />
            <!-- Clear search button -->
            <button
                v-if="searchInput"
                type="button"
                class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                aria-label="Clear search"
                @click="searchInput = ''; emitFilter()"
            >
                <svg
                    class="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                >
                    <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M6 18L18 6M6 6l12 12"
                    />
                </svg>
            </button>
        </div>
        
        <!-- Method filter buttons -->
        <div class="flex flex-wrap gap-1.5">
            <button
                v-for="method in httpMethods"
                :key="method"
                type="button"
                :class="getMethodButtonClass(method)"
                :disabled="disabled"
                :aria-pressed="selectedMethod === method"
                :aria-label="`Filter by ${method} method`"
                @click="toggleMethod(method)"
            >
                {{ method }}
            </button>
            
            <!-- Clear all filters button -->
            <button
                v-if="hasActiveFilter"
                type="button"
                class="px-2 py-1 rounded text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors"
                :disabled="disabled"
                aria-label="Clear all filters"
                @click="clearFilters"
            >
                <span class="flex items-center space-x-1">
                    <svg
                        class="w-3.5 h-3.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                    >
                        <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="2"
                            d="M6 18L18 6M6 6l12 12"
                        />
                    </svg>
                    <span>Clear</span>
                </span>
            </button>
        </div>
    </div>
</template>
