<script setup lang="ts">
/**
 * BodySection Component
 * 
 * Displays request body content with syntax highlighting based on content type.
 * For JSON bodies, uses the JsonViewer component for interactive tree view.
 * 
 * @validates Requirements 5.5
 */

import { computed } from 'vue';
import type { RequestBody } from '../types';
import CollapsibleSection from './CollapsibleSection.vue';
import CopyButton from './CopyButton.vue';
import JsonViewer from './JsonViewer.vue';

interface Props {
    /** The request body to display */
    body: RequestBody;
}

const props = defineProps<Props>();

/** Get a human-readable label for the body type */
const bodyTypeLabel = computed(() => {
    const labels: Record<string, string> = {
        json: 'JSON',
        text: 'Plain Text',
        xml: 'XML',
        html: 'HTML',
        binary: 'Binary',
        empty: 'Empty',
    };
    return labels[props.body.type] || 'Unknown';
});

/** Get the content to display */
const displayContent = computed(() => {
    if (props.body.type === 'json' && props.body.isValid) {
        return props.body.content;
    }
    return props.body.raw;
});

/** Get the content for copying */
const copyContent = computed(() => {
    if (props.body.type === 'json' && props.body.isValid && typeof props.body.content === 'object') {
        return JSON.stringify(props.body.content, null, 2);
    }
    return props.body.raw;
});

/** Check if body is JSON */
const isJson = computed(() => {
    return props.body.type === 'json' && props.body.isValid;
});

/** Get syntax highlighting class */
const syntaxClass = computed(() => {
    if (props.body.type === 'xml') return 'language-xml';
    if (props.body.type === 'html') return 'language-html';
    return 'language-text';
});
</script>

<template>
    <CollapsibleSection
        title="Body"
    >
        <div class="p-4">
            <!-- Header with type badge and copy button -->
            <div class="flex items-center justify-between mb-3">
                <div class="flex items-center space-x-2">
                    <span 
                        class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                        :class="[
                            body.isValid 
                                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                                : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                        ]"
                    >
                        {{ bodyTypeLabel }}
                    </span>
                    <span 
                        v-if="!body.isValid && body.type === 'json'"
                        class="text-xs text-yellow-600 dark:text-yellow-400"
                    >
                        (Invalid JSON - showing raw content)
                    </span>
                </div>
                <CopyButton
                    :text="copyContent"
                    label="Copy"
                    size="sm"
                />
            </div>
            
            <!-- JSON Viewer for valid JSON -->
            <div v-if="isJson" class="bg-gray-50 dark:bg-dark-900 rounded-lg border border-gray-200 dark:border-dark-700 p-4 overflow-x-auto">
                <JsonViewer :data="displayContent" />
            </div>
            
            <!-- Code block for other content types -->
            <div v-else class="code-block max-h-96 overflow-y-auto">
                <pre :class="syntaxClass"><code>{{ displayContent }}</code></pre>
            </div>
        </div>
    </CollapsibleSection>
</template>
