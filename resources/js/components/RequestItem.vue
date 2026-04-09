<script setup lang="ts">
/**
 * RequestItem Component
 * 
 * Displays a single captured request with method (colored), path, timestamp, and size.
 * Supports highlighting for new requests.
 * 
 * @validates Requirements 4.1, 4.4, 4.5
 */

import { computed, ref, onMounted } from 'vue';
import type { CapturedRequest, HttpMethod } from '../types';

interface Props {
    /** The captured request to display */
    request: CapturedRequest;
    /** Whether this request is currently selected */
    isSelected?: boolean;
    /** Whether this is a newly arrived request (for highlight animation) */
    isNew?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
    isSelected: false,
    isNew: false,
});

const emit = defineEmits<{
    /** Emitted when the request is clicked/selected */
    (e: 'select', requestId: string): void;
}>();

/** Track if highlight animation should be shown */
const showHighlight = ref(props.isNew);

/** Get the CSS class for the HTTP method badge */
const methodBadgeClass = computed(() => {
    const method = props.request.method.toLowerCase() as Lowercase<HttpMethod>;
    const baseClasses = 'inline-flex items-center px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wide';
    
    const methodClasses: Record<Lowercase<HttpMethod>, string> = {
        get: 'badge-http-get',
        post: 'badge-http-post',
        put: 'badge-http-put',
        patch: 'badge-http-patch',
        delete: 'badge-http-delete',
        head: 'badge-http-head',
        options: 'badge-http-options',
    };
    
    return `${baseClasses} ${methodClasses[method] || 'bg-gray-100 text-gray-600'}`;
});

/** Format the timestamp for display */
const formattedTimestamp = computed(() => {
    const date = new Date(props.request.timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    
    // If less than 1 minute ago, show "Just now"
    if (diffMins < 1) return 'Just now';
    
    // If less than 1 hour ago, show minutes
    if (diffMins < 60) return `${diffMins}m ago`;
    
    // If less than 24 hours ago, show hours
    if (diffHours < 24) return `${diffHours}h ago`;
    
    // Otherwise show date and time
    return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
});

/** Format the content length for display */
const formattedSize = computed(() => {
    const bytes = props.request.contentLength;
    
    if (bytes === 0) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
});

/** Truncate path if too long */
const displayPath = computed(() => {
    const path = props.request.path || '/';
    if (path.length > 50) {
        return path.substring(0, 47) + '...';
    }
    return path;
});

function handleSelect(): void {
    emit('select', props.request.id);
}

// Remove highlight after animation completes
onMounted(() => {
    if (props.isNew) {
        setTimeout(() => {
            showHighlight.value = false;
        }, 2000);
    }
});
</script>

<template>
    <div
        :class="[
            'group relative p-3 rounded-lg cursor-pointer transition-all duration-200',
            'border',
            isSelected
                ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-300 dark:border-primary-700'
                : 'bg-white dark:bg-dark-800 border-gray-200 dark:border-dark-700 hover:border-gray-300 dark:hover:border-dark-600 hover:bg-gray-50 dark:hover:bg-dark-750',
            showHighlight && 'animate-pulse-highlight'
        ]"
        role="button"
        tabindex="0"
        :aria-selected="isSelected"
        :aria-label="`${request.method} request to ${request.path}`"
        @click="handleSelect"
        @keydown.enter="handleSelect"
        @keydown.space.prevent="handleSelect"
    >
        <!-- New request indicator -->
        <div
            v-if="showHighlight"
            class="absolute -left-1 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary-500 rounded-full"
        ></div>
        
        <!-- Main content row -->
        <div class="flex items-center space-x-3">
            <!-- HTTP Method badge -->
            <span :class="methodBadgeClass">
                {{ request.method }}
            </span>
            
            <!-- Path -->
            <span 
                class="flex-1 font-mono text-sm text-gray-700 dark:text-gray-300 truncate"
                :title="request.path"
            >
                {{ displayPath }}
            </span>
        </div>
        
        <!-- Footer row: Timestamp and size -->
        <div class="flex items-center justify-between mt-2 text-xs text-gray-500 dark:text-gray-400">
            <!-- Timestamp -->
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
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                </svg>
                <span>{{ formattedTimestamp }}</span>
            </span>
            
            <!-- Size -->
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
                        d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4"
                    />
                </svg>
                <span>{{ formattedSize }}</span>
            </span>
        </div>
    </div>
</template>
