<script setup lang="ts">
/**
 * JsonViewer Component
 * 
 * An interactive JSON tree viewer with expand/collapse functionality,
 * syntax highlighting, and copy-per-node capability.
 * 
 * @validates Requirements 5.8, 5.9
 */

import { ref, computed } from 'vue';
import CopyButton from './CopyButton.vue';

interface Props {
    /** The JSON data to display */
    data: unknown;
    /** Initial expansion depth (default: 2) */
    initialDepth?: number;
    /** Current depth level (used internally for recursion) */
    depth?: number;
    /** Property name (used internally for recursion) */
    propertyName?: string;
    /** Whether this is the root node */
    isRoot?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
    initialDepth: 2,
    depth: 0,
    propertyName: '',
    isRoot: true,
});

/** Track expanded state for this node */
const isExpanded = ref(props.depth < props.initialDepth);

/** Determine the type of the data */
const dataType = computed(() => {
    if (props.data === null) return 'null';
    if (Array.isArray(props.data)) return 'array';
    return typeof props.data;
});

/** Check if data is expandable (object or array) */
const isExpandable = computed(() => {
    return dataType.value === 'object' || dataType.value === 'array';
});

/** Get entries for objects/arrays */
const entries = computed(() => {
    if (dataType.value === 'array') {
        return (props.data as unknown[]).map((value, index) => ({
            key: String(index),
            value,
            isArrayIndex: true,
        }));
    }
    if (dataType.value === 'object' && props.data !== null) {
        return Object.entries(props.data as Record<string, unknown>).map(([key, value]) => ({
            key,
            value,
            isArrayIndex: false,
        }));
    }
    return [];
});

/** Get the count of items for preview */
const itemCount = computed(() => {
    if (dataType.value === 'array') {
        return (props.data as unknown[]).length;
    }
    if (dataType.value === 'object' && props.data !== null) {
        return Object.keys(props.data as Record<string, unknown>).length;
    }
    return 0;
});

/** Get preview text for collapsed state */
const collapsedPreview = computed(() => {
    if (dataType.value === 'array') {
        return `Array(${itemCount.value})`;
    }
    if (dataType.value === 'object') {
        const keys = Object.keys(props.data as Record<string, unknown>);
        if (keys.length === 0) return '{}';
        if (keys.length <= 3) {
            return `{ ${keys.join(', ')} }`;
        }
        return `{ ${keys.slice(0, 3).join(', ')}, ... }`;
    }
    return '';
});

/** Get the CSS class for the value based on type */
const valueClass = computed(() => {
    switch (dataType.value) {
        case 'string':
            return 'text-green-600 dark:text-green-400';
        case 'number':
            return 'text-blue-600 dark:text-blue-400';
        case 'boolean':
            return 'text-purple-600 dark:text-purple-400';
        case 'null':
            return 'text-gray-500 dark:text-gray-400 italic';
        default:
            return 'text-gray-700 dark:text-gray-300';
    }
});

/** Format the value for display */
const displayValue = computed(() => {
    if (dataType.value === 'string') {
        const str = props.data as string;
        // Truncate long strings
        if (str.length > 100) {
            return `"${str.substring(0, 100)}..."`;
        }
        return `"${str}"`;
    }
    if (dataType.value === 'null') {
        return 'null';
    }
    if (dataType.value === 'boolean') {
        return String(props.data);
    }
    if (dataType.value === 'number') {
        return String(props.data);
    }
    return '';
});

/** Get the JSON string for copying */
const copyValue = computed(() => {
    return JSON.stringify(props.data, null, 2);
});

/** Toggle expanded state */
function toggle(): void {
    if (isExpandable.value) {
        isExpanded.value = !isExpanded.value;
    }
}

/** Expand all nodes */
function expandAll(): void {
    isExpanded.value = true;
}

/** Collapse all nodes */
function collapseAll(): void {
    isExpanded.value = false;
}
</script>

<template>
    <div :class="['json-viewer', { 'json-viewer-root': isRoot }]">
        <!-- Root controls -->
        <div v-if="isRoot && isExpandable" class="flex items-center justify-end space-x-2 mb-2">
            <button
                type="button"
                class="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                @click="expandAll"
            >
                Expand all
            </button>
            <span class="text-gray-300 dark:text-gray-600">|</span>
            <button
                type="button"
                class="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                @click="collapseAll"
            >
                Collapse all
            </button>
        </div>

        <!-- Node content -->
        <div class="flex items-start group">
            <!-- Expand/collapse toggle -->
            <button
                v-if="isExpandable"
                type="button"
                class="flex-shrink-0 w-4 h-4 mr-1 flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                :aria-expanded="isExpanded"
                :aria-label="isExpanded ? 'Collapse' : 'Expand'"
                @click="toggle"
            >
                <svg
                    :class="['w-3 h-3 transition-transform', isExpanded ? 'rotate-90' : '']"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                </svg>
            </button>
            <span v-else class="w-4 mr-1"></span>

            <!-- Property name -->
            <span
                v-if="propertyName"
                class="text-gray-800 dark:text-gray-200 font-medium mr-1"
            >
                {{ propertyName }}:
            </span>

            <!-- Value display -->
            <span v-if="!isExpandable" :class="['font-mono text-sm', valueClass]">
                {{ displayValue }}
            </span>

            <!-- Expandable preview (collapsed) -->
            <template v-else>
                <span
                    v-if="!isExpanded"
                    class="font-mono text-sm text-gray-500 dark:text-gray-400 cursor-pointer hover:text-gray-700 dark:hover:text-gray-300"
                    @click="toggle"
                >
                    {{ collapsedPreview }}
                </span>
                <span v-else class="font-mono text-sm text-gray-500 dark:text-gray-400">
                    {{ dataType === 'array' ? '[' : '{' }}
                </span>
            </template>

            <!-- Copy button (shown on hover) -->
            <CopyButton
                :text="copyValue"
                size="sm"
                class="ml-2 opacity-0 group-hover:opacity-100 transition-opacity"
            />
        </div>

        <!-- Expanded children -->
        <div
            v-if="isExpandable && isExpanded"
            class="ml-4 pl-2 border-l border-gray-200 dark:border-dark-600"
        >
            <div
                v-for="entry in entries"
                :key="entry.key"
                class="py-0.5"
            >
                <JsonViewer
                    :data="entry.value"
                    :property-name="entry.isArrayIndex ? `[${entry.key}]` : entry.key"
                    :depth="depth + 1"
                    :initial-depth="initialDepth"
                    :is-root="false"
                />
            </div>
            
            <!-- Closing bracket -->
            <span class="font-mono text-sm text-gray-500 dark:text-gray-400">
                {{ dataType === 'array' ? ']' : '}' }}
            </span>
        </div>
    </div>
</template>

<style scoped>
.json-viewer-root {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
    font-size: 0.875rem;
    line-height: 1.5;
}
</style>
