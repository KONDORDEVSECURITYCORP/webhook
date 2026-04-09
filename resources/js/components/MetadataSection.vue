<script setup lang="ts">
/**
 * MetadataSection Component
 * 
 * Displays request metadata including client IP, timestamp, content length, and content type.
 * 
 * @validates Requirements 5.7
 */

import { computed } from 'vue';
import CollapsibleSection from './CollapsibleSection.vue';
import CopyButton from './CopyButton.vue';

interface Props {
    /** Client IP address */
    clientIp: string;
    /** Request timestamp (ISO 8601) */
    timestamp: string;
    /** Content length in bytes */
    contentLength: number;
    /** Content type header */
    contentType: string;
}

const props = defineProps<Props>();

/** Format timestamp for display */
const formattedTimestamp = computed(() => {
    const date = new Date(props.timestamp);
    return date.toLocaleString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        timeZoneName: 'short',
    });
});

/** Format ISO timestamp */
const isoTimestamp = computed(() => {
    return props.timestamp;
});

/** Format content length for display */
const formattedSize = computed(() => {
    const bytes = props.contentLength;
    if (bytes === 0) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
});

/** Metadata items for display */
const metadataItems = computed(() => [
    {
        label: 'Client IP',
        value: props.clientIp,
        icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />`,
        copyValue: props.clientIp,
    },
    {
        label: 'Timestamp',
        value: formattedTimestamp.value,
        icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />`,
        copyValue: isoTimestamp.value,
    },
    {
        label: 'Content Length',
        value: formattedSize.value,
        icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />`,
        copyValue: String(props.contentLength),
    },
    {
        label: 'Content Type',
        value: props.contentType || 'Not specified',
        icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />`,
        copyValue: props.contentType,
    },
]);
</script>

<template>
    <CollapsibleSection
        title="Metadata"
        :default-expanded="true"
    >
        <div class="p-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                    v-for="item in metadataItems"
                    :key="item.label"
                    class="flex items-start space-x-3 p-3 rounded-lg bg-gray-50 dark:bg-dark-900"
                >
                    <!-- Icon -->
                    <svg
                        class="w-5 h-5 text-gray-400 dark:text-gray-500 flex-shrink-0 mt-0.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                        v-html="item.icon"
                    />
                    
                    <!-- Content -->
                    <div class="flex-1 min-w-0">
                        <p class="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                            {{ item.label }}
                        </p>
                        <p 
                            class="mt-1 text-sm font-mono text-gray-900 dark:text-white break-all"
                            :title="item.copyValue"
                        >
                            {{ item.value }}
                        </p>
                    </div>
                    
                    <!-- Copy button -->
                    <CopyButton
                        v-if="item.copyValue"
                        :text="item.copyValue"
                        size="sm"
                    />
                </div>
            </div>
        </div>
    </CollapsibleSection>
</template>
