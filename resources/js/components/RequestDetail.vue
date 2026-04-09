<script setup lang="ts">
/**
 * RequestDetail Component
 * 
 * Main container for displaying detailed information about a captured request.
 * Uses collapsible sections to organize headers, query params, form data, body, files, and metadata.
 * 
 * @validates Requirements 5.1
 */

import { computed } from 'vue';
import type { CapturedRequest, HttpMethod } from '../types';
import CopyButton from './CopyButton.vue';
import HeadersSection from './HeadersSection.vue';
import QueryParamsSection from './QueryParamsSection.vue';
import FormDataSection from './FormDataSection.vue';
import BodySection from './BodySection.vue';
import FilesSection from './FilesSection.vue';
import MetadataSection from './MetadataSection.vue';

interface Props {
    /** The captured request to display */
    request: CapturedRequest | null;
}

const props = defineProps<Props>();

/** Get the CSS class for the HTTP method badge */
const methodBadgeClass = computed(() => {
    if (!props.request) return '';
    
    const method = props.request.method.toLowerCase() as Lowercase<HttpMethod>;
    const baseClasses = 'inline-flex items-center px-3 py-1 rounded-md text-sm font-bold uppercase tracking-wide';
    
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

/** Check if request has headers */
const hasHeaders = computed(() => {
    return props.request && props.request.headers.length > 0;
});

/** Check if request has query params */
const hasQueryParams = computed(() => {
    return props.request && props.request.queryParams.length > 0;
});

/** Check if request has form data */
const hasFormData = computed(() => {
    return props.request && props.request.formData.length > 0;
});

/** Check if request has body content */
const hasBody = computed(() => {
    return props.request && props.request.body.type !== 'empty';
});

/** Check if request has files */
const hasFiles = computed(() => {
    return props.request && props.request.files.length > 0;
});
</script>

<template>
    <!-- Empty state when no request is selected -->
    <div
        v-if="!request"
        class="flex items-center justify-center h-full"
    >
        <div class="text-center px-4">
            <svg
                class="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
            >
                <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="1.5"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
            </svg>
            <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No request selected
            </h3>
            <p class="text-sm text-gray-500 dark:text-gray-400">
                Select a request from the list to view its details.
            </p>
        </div>
    </div>

    <!-- Request detail view -->
    <div
        v-else
        class="h-full overflow-y-auto"
    >
        <!-- Header with method and URL -->
        <div class="sticky top-0 z-10 bg-white dark:bg-dark-800 border-b border-gray-200 dark:border-dark-700 p-4">
            <div class="flex items-start space-x-3">
                <!-- HTTP Method badge -->
                <span :class="methodBadgeClass">
                    {{ request.method }}
                </span>
                
                <!-- URL with copy button -->
                <div class="flex-1 min-w-0">
                    <div class="flex items-center space-x-2">
                        <code 
                            class="flex-1 font-mono text-sm text-gray-700 dark:text-gray-300 break-all"
                            :title="request.url"
                        >
                            {{ request.url }}
                        </code>
                        <CopyButton 
                            :text="request.url" 
                            size="sm"
                            label=""
                        />
                    </div>
                </div>
            </div>
        </div>

        <!-- Collapsible sections -->
        <div class="p-4 space-y-4">
            <!-- Metadata Section (always visible) -->
            <MetadataSection
                :client-ip="request.clientIp"
                :timestamp="request.timestamp"
                :content-length="request.contentLength"
                :content-type="request.contentType"
            />

            <!-- Headers Section -->
            <HeadersSection
                v-if="hasHeaders"
                :headers="request.headers"
            />

            <!-- Query Params Section -->
            <QueryParamsSection
                v-if="hasQueryParams"
                :params="request.queryParams"
            />

            <!-- Form Data Section -->
            <FormDataSection
                v-if="hasFormData"
                :fields="request.formData"
            />

            <!-- Body Section -->
            <BodySection
                v-if="hasBody"
                :body="request.body"
            />

            <!-- Files Section -->
            <FilesSection
                v-if="hasFiles"
                :files="request.files"
            />
        </div>
    </div>
</template>
