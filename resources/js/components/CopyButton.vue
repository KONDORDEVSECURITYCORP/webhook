<script setup lang="ts">
/**
 * CopyButton Component
 * 
 * A reusable button that copies text to the clipboard with visual feedback.
 * Shows a checkmark icon briefly after successful copy.
 * 
 * @validates Requirements 1.3
 */

import { ref } from 'vue';

interface Props {
    /** The text to copy to clipboard */
    text: string;
    /** Optional label for the button */
    label?: string;
    /** Size variant: 'sm' | 'md' | 'lg' */
    size?: 'sm' | 'md' | 'lg';
}

const props = withDefaults(defineProps<Props>(), {
    label: '',
    size: 'md',
});

const emit = defineEmits<{
    /** Emitted when copy is successful */
    (e: 'copied'): void;
    /** Emitted when copy fails */
    (e: 'error', error: Error): void;
}>();

const isCopied = ref(false);
const isError = ref(false);

const sizeClasses = {
    sm: 'p-1',
    md: 'p-2',
    lg: 'p-3',
};

const iconSizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
};

async function handleCopy(): Promise<void> {
    try {
        await navigator.clipboard.writeText(props.text);
        isCopied.value = true;
        isError.value = false;
        emit('copied');
        
        // Reset after 2 seconds
        setTimeout(() => {
            isCopied.value = false;
        }, 2000);
    } catch (err) {
        isError.value = true;
        isCopied.value = false;
        emit('error', err instanceof Error ? err : new Error('Failed to copy'));
        
        // Reset error state after 2 seconds
        setTimeout(() => {
            isError.value = false;
        }, 2000);
    }
}
</script>

<template>
    <button
        type="button"
        :class="[
            'btn-ghost rounded-lg transition-all duration-200',
            sizeClasses[size],
            {
                'text-green-600 dark:text-green-400': isCopied,
                'text-red-600 dark:text-red-400': isError,
            }
        ]"
        :aria-label="isCopied ? 'Copied!' : (label || 'Copy to clipboard')"
        :title="isCopied ? 'Copied!' : (label || 'Copy to clipboard')"
        @click="handleCopy"
    >
        <span v-if="label" class="mr-2 text-sm">{{ label }}</span>
        
        <!-- Success checkmark icon -->
        <svg
            v-if="isCopied"
            :class="iconSizeClasses[size]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
        >
            <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M5 13l4 4L19 7"
            />
        </svg>
        
        <!-- Error X icon -->
        <svg
            v-else-if="isError"
            :class="iconSizeClasses[size]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
        >
            <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
            />
        </svg>
        
        <!-- Default copy icon -->
        <svg
            v-else
            :class="iconSizeClasses[size]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
        >
            <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
            />
        </svg>
    </button>
</template>
