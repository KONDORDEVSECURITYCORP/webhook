<script setup lang="ts">
/**
 * EndpointItem Component
 * 
 * Displays a single endpoint with its UUID, URL, and request count.
 * Includes copy button and delete functionality.
 * 
 * @validates Requirements 1.2, 1.3, 6.4
 */

import { computed } from 'vue';
import type { Endpoint } from '../types';
import CopyButton from './CopyButton.vue';

interface Props {
    /** The endpoint to display */
    endpoint: Endpoint;
    /** Whether this endpoint is currently selected */
    isSelected?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
    isSelected: false,
});

const emit = defineEmits<{
    /** Emitted when the endpoint is clicked/selected */
    (e: 'select', uuid: string): void;
    /** Emitted when the delete button is clicked */
    (e: 'delete', uuid: string): void;
    /** Emitted when the URL is copied */
    (e: 'copied', uuid: string): void;
}>();

/** Extract the short UUID for display (first 8 characters) */
const shortUuid = computed(() => props.endpoint.uuid.substring(0, 8));

/** Format the request count with proper pluralization */
const requestCountText = computed(() => {
    const count = props.endpoint.requestCount;
    return count === 1 ? '1 request' : `${count} requests`;
});

/** Format the relative time since last request */
const lastRequestText = computed(() => {
    if (!props.endpoint.lastRequestAt) {
        return 'No requests yet';
    }
    
    const lastRequest = new Date(props.endpoint.lastRequestAt);
    const now = new Date();
    const diffMs = now.getTime() - lastRequest.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
});

function handleSelect(): void {
    emit('select', props.endpoint.uuid);
}

function handleDelete(event: Event): void {
    event.stopPropagation();
    emit('delete', props.endpoint.uuid);
}

function handleCopied(): void {
    emit('copied', props.endpoint.uuid);
}
</script>

<template>
    <div
        :class="[
            'group relative p-3 rounded-lg cursor-pointer transition-all duration-200',
            'border',
            isSelected
                ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-300 dark:border-primary-700'
                : 'bg-white dark:bg-dark-800 border-gray-200 dark:border-dark-700 hover:border-gray-300 dark:hover:border-dark-600 hover:bg-gray-50 dark:hover:bg-dark-750'
        ]"
        role="button"
        tabindex="0"
        :aria-selected="isSelected"
        :aria-label="`Endpoint ${shortUuid}, ${requestCountText}`"
        @click="handleSelect"
        @keydown.enter="handleSelect"
        @keydown.space.prevent="handleSelect"
    >
        <!-- Header row: UUID and actions -->
        <div class="flex items-center justify-between mb-2">
            <!-- UUID badge -->
            <div class="flex items-center space-x-2">
                <span 
                    :class="[
                        'inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-medium',
                        isSelected
                            ? 'bg-primary-100 dark:bg-primary-800/40 text-primary-700 dark:text-primary-300'
                            : 'bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400'
                    ]"
                >
                    {{ shortUuid }}
                </span>
                
                <!-- Active indicator -->
                <span
                    v-if="endpoint.isActive"
                    class="w-2 h-2 rounded-full bg-green-500"
                    title="Active (received requests in last 24h)"
                ></span>
            </div>
            
            <!-- Action buttons -->
            <div class="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <!-- Copy button -->
                <CopyButton
                    :text="endpoint.url"
                    size="sm"
                    @copied="handleCopied"
                />
                
                <!-- Delete button -->
                <button
                    type="button"
                    class="btn-ghost p-1 rounded text-gray-400 hover:text-red-500 dark:hover:text-red-400"
                    aria-label="Delete endpoint"
                    title="Delete endpoint"
                    @click="handleDelete"
                >
                    <svg
                        class="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                    >
                        <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="2"
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                    </svg>
                </button>
            </div>
        </div>
        
        <!-- URL display -->
        <div class="mb-2">
            <p 
                class="text-sm font-mono text-gray-700 dark:text-gray-300 truncate"
                :title="endpoint.url"
            >
                {{ endpoint.url }}
            </p>
        </div>
        
        <!-- Footer row: Request count and last request time -->
        <div class="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <span class="flex items-center space-x-1">
                <!-- Request icon -->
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
                        d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                    />
                </svg>
                <span>{{ requestCountText }}</span>
            </span>
            
            <span>{{ lastRequestText }}</span>
        </div>
    </div>
</template>
