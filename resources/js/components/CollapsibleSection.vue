<script setup lang="ts">
/**
 * CollapsibleSection Component
 * 
 * A reusable collapsible section with header and expandable content.
 * Used by detail sections to organize request information.
 */

import { ref } from 'vue';

interface Props {
    /** Section title */
    title: string;
    /** Optional badge count to show */
    count?: number;
    /** Whether the section is expanded by default */
    defaultExpanded?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
    count: undefined,
    defaultExpanded: true,
});

const isExpanded = ref(props.defaultExpanded);

function toggle(): void {
    isExpanded.value = !isExpanded.value;
}
</script>

<template>
    <div class="card overflow-hidden">
        <!-- Section header -->
        <button
            type="button"
            class="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 dark:hover:bg-dark-750 transition-colors"
            :aria-expanded="isExpanded"
            @click="toggle"
        >
            <div class="flex items-center space-x-2">
                <h3 class="text-sm font-semibold text-gray-900 dark:text-white">
                    {{ title }}
                </h3>
                <span
                    v-if="count !== undefined"
                    class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400"
                >
                    {{ count }}
                </span>
            </div>
            
            <!-- Chevron icon -->
            <svg
                :class="[
                    'w-5 h-5 text-gray-400 transition-transform duration-200',
                    isExpanded ? 'rotate-180' : ''
                ]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
            >
                <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19 9l-7 7-7-7"
                />
            </svg>
        </button>
        
        <!-- Section content -->
        <div
            v-show="isExpanded"
            class="border-t border-gray-200 dark:border-dark-700"
        >
            <slot />
        </div>
    </div>
</template>
