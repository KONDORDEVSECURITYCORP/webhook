<script setup lang="ts">
/**
 * FormDataSection Component
 * 
 * Displays form data fields in a key-value table format with copy functionality.
 * 
 * @validates Requirements 5.4
 */

import type { FormField } from '../types';
import CollapsibleSection from './CollapsibleSection.vue';
import CopyButton from './CopyButton.vue';

interface Props {
    /** Array of form fields to display */
    fields: FormField[];
}

const props = defineProps<Props>();

/** Format all fields as text for copying */
function formatFieldsForCopy(): string {
    return props.fields
        .map(f => `${f.name}: ${f.value}`)
        .join('\n');
}

/** Format fields as URL-encoded form data */
function formatFieldsAsFormData(): string {
    return props.fields
        .map(f => `${encodeURIComponent(f.name)}=${encodeURIComponent(f.value)}`)
        .join('&');
}
</script>

<template>
    <CollapsibleSection
        title="Form Data"
        :count="fields.length"
    >
        <div class="p-4">
            <!-- Copy buttons -->
            <div class="flex justify-end space-x-2 mb-3">
                <CopyButton
                    :text="formatFieldsAsFormData()"
                    label="Copy as form data"
                    size="sm"
                />
                <CopyButton
                    :text="formatFieldsForCopy()"
                    label="Copy as text"
                    size="sm"
                />
            </div>
            
            <!-- Fields table -->
            <div class="overflow-x-auto">
                <table class="w-full text-sm">
                    <thead>
                        <tr class="border-b border-gray-200 dark:border-dark-700">
                            <th class="text-left py-2 pr-4 font-medium text-gray-500 dark:text-gray-400 w-1/3">
                                Field
                            </th>
                            <th class="text-left py-2 font-medium text-gray-500 dark:text-gray-400">
                                Value
                            </th>
                            <th class="w-10"></th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-100 dark:divide-dark-700">
                        <tr
                            v-for="(field, index) in fields"
                            :key="`${field.name}-${index}`"
                            class="group hover:bg-gray-50 dark:hover:bg-dark-750"
                        >
                            <td class="py-2 pr-4 font-mono text-gray-900 dark:text-gray-100 break-all">
                                {{ field.name }}
                            </td>
                            <td class="py-2 font-mono text-gray-600 dark:text-gray-400 break-all">
                                <span v-if="field.value.length > 200" :title="field.value">
                                    {{ field.value.substring(0, 200) }}...
                                </span>
                                <span v-else>{{ field.value }}</span>
                            </td>
                            <td class="py-2 pl-2">
                                <CopyButton
                                    :text="field.value"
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
