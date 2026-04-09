<script setup lang="ts">
/**
 * HeadersSection Component
 * 
 * Displays HTTP headers in a key-value table format with copy functionality.
 * 
 * @validates Requirements 5.2
 */

import type { Header } from '../types';
import CollapsibleSection from './CollapsibleSection.vue';
import CopyButton from './CopyButton.vue';

interface Props {
    /** Array of headers to display */
    headers: Header[];
}

const props = defineProps<Props>();

/** Format all headers as a string for copying */
function formatHeadersForCopy(): string {
    return props.headers
        .map(h => `${h.name}: ${h.value}`)
        .join('\n');
}
</script>

<template>
    <CollapsibleSection
        title="Headers"
        :count="headers.length"
    >
        <div class="p-4">
            <!-- Copy all headers button -->
            <div class="flex justify-end mb-3">
                <CopyButton
                    :text="formatHeadersForCopy()"
                    label="Copy all"
                    size="sm"
                />
            </div>
            
            <!-- Headers table -->
            <div class="overflow-x-auto">
                <table class="w-full text-sm">
                    <thead>
                        <tr class="border-b border-gray-200 dark:border-dark-700">
                            <th class="text-left py-2 pr-4 font-medium text-gray-500 dark:text-gray-400 w-1/3">
                                Name
                            </th>
                            <th class="text-left py-2 font-medium text-gray-500 dark:text-gray-400">
                                Value
                            </th>
                            <th class="w-10"></th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-100 dark:divide-dark-700">
                        <tr
                            v-for="header in headers"
                            :key="header.name"
                            class="group hover:bg-gray-50 dark:hover:bg-dark-750"
                        >
                            <td class="py-2 pr-4 font-mono text-gray-900 dark:text-gray-100 break-all">
                                {{ header.name }}
                            </td>
                            <td class="py-2 font-mono text-gray-600 dark:text-gray-400 break-all">
                                {{ header.value }}
                            </td>
                            <td class="py-2 pl-2">
                                <CopyButton
                                    :text="header.value"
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
