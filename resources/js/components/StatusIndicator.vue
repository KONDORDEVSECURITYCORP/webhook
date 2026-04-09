<script setup lang="ts">
/**
 * StatusIndicator Component
 * 
 * Displays the WebSocket connection status with a visual indicator.
 * Shows connected (green), disconnected (red), or reconnecting (yellow) states.
 * 
 * @validates Requirements 3.4
 */

import { computed } from 'vue';
import { useWebSocket } from '../composables/useWebSocket';

const { connectionStatus } = useWebSocket();

const statusConfig = computed(() => {
    switch (connectionStatus.value) {
        case 'connected':
            return {
                dotClass: 'status-connected',
                label: 'Connected',
                textClass: 'text-green-600 dark:text-green-400',
            };
        case 'reconnecting':
            return {
                dotClass: 'status-reconnecting',
                label: 'Reconnecting...',
                textClass: 'text-yellow-600 dark:text-yellow-400',
            };
        case 'disconnected':
        default:
            return {
                dotClass: 'status-disconnected',
                label: 'Disconnected',
                textClass: 'text-red-600 dark:text-red-400',
            };
    }
});
</script>

<template>
    <div class="flex items-center space-x-2" role="status" :aria-label="`Connection status: ${statusConfig.label}`">
        <span :class="statusConfig.dotClass"></span>
        <span :class="['text-sm', statusConfig.textClass]">
            {{ statusConfig.label }}
        </span>
    </div>
</template>
