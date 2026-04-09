<script setup lang="ts">
/**
 * QueryParamsSection Component
 * 
 * Displays URL query parameters in a key-value table format with copy functionality.
 * 
 * @validates Requirements 5.3
 */

import type { QueryParam } from '../types';
import CollapsibleSection from './CollapsibleSection.vue';
import CopyButton from './CopyButton.vue';

interface Props {
    /** Array of query parameters to display */
    params: QueryParam[];
}

const props = defineProps<Props>();

/** Format all params as a query string for copying */
function formatParamsForCopy(): string {
    return props.params
        .map(p => `${encodeURIComponent(p.name)}=${encodeURIComponent(p.value)}`)
        .join('&');
}

/** Format params as key-value pairs for copying */
function formatParamsAsText(): string {
    return props.params
        .map(p => `${p.name}: ${p.value}`)
        .join('\n');
}
</script>

<template>
    <CollapsibleSection
        title="Query Parameters"
        :count="params.length"
    >
        <div class="p-4">
            <!-- Copy buttons -->
            <div class="flex justify-end space-x-2 mb-3">
                <CopyButton
                    :text="formatParamsForCopy()"
                    label="Copy as query string"
                    size="sm"
                />
                <CopyButton
                    :text="formatParamsAsText()"
                    label="Copy as text"
                    size="sm"
                />
            </div>
            
            <!-- Params table -->
            <div class="overflow-x-auto">
                <table class="w-full text-sm">
                    <thead>
                        <tr class="border-b border-gray-200 dark:border-dark-700">
                            <th class="text-left py-2 pr-4 font-medium text-gray-500 dark:text-gray-400 w-1/3">
                                Parameter
                            </th>
                            <th class="text-left py-2 font-medium text-gray-500 dark:text-gray-400">
                                Value
                            </th>
                            <th class="w-10"></th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-100 dark:divide-dark-700">
                        <tr
                            v-for="(param, index) in params"
                            :key="`${param.name}-${index}`"
                            class="group hover:bg-gray-50 dark:hover:bg-dark-750"
                        >
                            <td class="py-2 pr-4 font-mono text-gray-900 dark:text-gray-100 break-all">
                                {{ param.name }}
                            </td>
                            <td class="py-2 font-mono text-gray-600 dark:text-gray-400 break-all">
                                {{ param.value }}
                            </td>
                            <td class="py-2 pl-2">
                                <CopyButton
                                    :text="param.value"
                                    size="sm"
                                    class="opacity-0 group-hover:opacity-100 transition-opacity"
                                />
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </CollapsibleSection>
</template>
