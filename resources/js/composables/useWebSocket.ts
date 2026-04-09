/**
 * Composable for WebSocket connection management.
 * 
 * @validates Requirements 3.1, 3.4, 3.5
 */

import { ref, type Ref } from 'vue';
import type { ConnectionStatus, NewRequestEvent, EndpointDeletedEvent } from '../types';

export interface UseWebSocket {
    isConnected: Ref<boolean>;
    connectionStatus: Ref<ConnectionStatus>;
    subscribe: (channel: string, callback: (data: NewRequestEvent | EndpointDeletedEvent) => void) => void;
    unsubscribe: (channel: string) => void;
    connect: () => void;
    disconnect: () => void;
    handleReconnect: () => void;
}

const isConnected = ref(false);
const connectionStatus = ref<ConnectionStatus>('disconnected');
const subscriptions = new Map<string, (data: unknown) => void>();

// @ts-expect-error - Will be used when Laravel Echo is integrated
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const _echo: unknown = null;
let reconnectAttempts = 0;
const maxReconnectAttempts = 10;
const baseReconnectDelay = 1000;

export function useWebSocket(): UseWebSocket {
    function connect(): void {
        if (typeof window === 'undefined') return;
        
        connectionStatus.value = 'reconnecting';
        
        // Laravel Echo will be initialized here when available
        // For now, we'll simulate the connection
        setTimeout(() => {
            isConnected.value = true;
            connectionStatus.value = 'connected';
            reconnectAttempts = 0;
        }, 100);
    }

    function disconnect(): void {
        isConnected.value = false;
        connectionStatus.value = 'disconnected';
        subscriptions.clear();
    }

    function subscribe(channel: string, callback: (data: NewRequestEvent | EndpointDeletedEvent) => void): void {
        subscriptions.set(channel, callback as (data: unknown) => void);
        
        // When Laravel Echo is available, subscribe to the channel
        // echo?.private(channel).listen('.new_request', callback);
    }

    function unsubscribe(channel: string): void {
        subscriptions.delete(channel);
        // echo?.leave(channel);
    }

    function handleReconnect(): void {
        if (reconnectAttempts >= maxReconnectAttempts) {
            connectionStatus.value = 'disconnected';
            return;
        }
        
        reconnectAttempts++;
        const delay = Math.min(baseReconnectDelay * Math.pow(2, reconnectAttempts), 30000);
        
        setTimeout(() => {
            connect();
        }, delay);
    }

    return {
        isConnected,
        connectionStatus,
        subscribe,
        unsubscribe,
        connect,
        disconnect,
        handleReconnect,
    };
}

export { isConnected, connectionStatus };
