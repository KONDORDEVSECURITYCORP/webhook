/**
 * Composable for managing webhook endpoints.
 * 
 * Provides reactive state and methods for creating, selecting,
 * deleting, and copying endpoint URLs.
 * 
 * @validates Requirements 1.1, 1.3, 6.1, 6.2, 6.3
 */

import { ref, type Ref } from 'vue';
import type { Endpoint } from '../types';
import * as endpointsApi from '../api/endpoints';

/**
 * Interface for the useEndpoints composable return type.
 */
export interface UseEndpoints {
    /** Reactive list of all endpoints */
    endpoints: Ref<Endpoint[]>;
    /** Currently selected endpoint */
    currentEndpoint: Ref<Endpoint | null>;
    /** Loading state indicator */
    isLoading: Ref<boolean>;
    /** Error state */
    error: Ref<string | null>;
    /** Whether copy operation was successful (for UI feedback) */
    copySuccess: Ref<boolean>;
    /** Creates a new endpoint and adds it to the list */
    createEndpoint: () => Promise<Endpoint>;
    /** Selects an endpoint by UUID */
    selectEndpoint: (uuid: string) => void;
    /** Deletes an endpoint by UUID */
    deleteEndpoint: (uuid: string) => Promise<void>;
    /** Copies endpoint URL to clipboard */
    copyUrl: (uuid: string) => Promise<void>;
    /** Fetches all endpoints from the API */
    fetchEndpoints: () => Promise<void>;
    /** Clears the error state */
    clearError: () => void;
    /** Updates an endpoint in the list (for real-time updates) */
    updateEndpoint: (endpoint: Endpoint) => void;
    /** Increments request count for an endpoint (for WebSocket updates) */
    incrementRequestCount: (uuid: string) => void;
}

// Shared state across all component instances (singleton pattern)
const endpoints = ref<Endpoint[]>([]);
const currentEndpoint = ref<Endpoint | null>(null);
const isLoading = ref(false);
const error = ref<string | null>(null);
const copySuccess = ref(false);

/**
 * Composable for managing webhook endpoints.
 * 
 * Uses a singleton pattern to share state across all components
 * that use this composable.
 * 
 * @returns UseEndpoints interface with reactive state and methods
 * 
 * @example
 * ```typescript
 * const { endpoints, createEndpoint, selectEndpoint } = useEndpoints();
 * 
 * // Create a new endpoint
 * const newEndpoint = await createEndpoint();
 * 
 * // Select an endpoint
 * selectEndpoint(newEndpoint.uuid);
 * 
 * // Copy URL to clipboard
 * await copyUrl(newEndpoint.uuid);
 * ```
 */
export function useEndpoints(): UseEndpoints {
    /**
     * Fetches all endpoints from the API.
     * 
     * @validates Requirements 6.1
     */
    async function fetchEndpoints(): Promise<void> {
        isLoading.value = true;
        error.value = null;
        
        try {
            endpoints.value = await endpointsApi.fetchEndpoints();
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to fetch endpoints';
            error.value = message;
            throw err;
        } finally {
            isLoading.value = false;
        }
    }

    /**
     * Creates a new endpoint and adds it to the list.
     * 
     * @returns The newly created endpoint
     * @validates Requirements 1.1, 6.1
     */
    async function createEndpoint(): Promise<Endpoint> {
        isLoading.value = true;
        error.value = null;
        
        try {
            const newEndpoint = await endpointsApi.createEndpoint();
            
            // Add to the beginning of the list (most recent first)
            endpoints.value = [newEndpoint, ...endpoints.value];
            
            // Automatically select the new endpoint
            currentEndpoint.value = newEndpoint;
            
            return newEndpoint;
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to create endpoint';
            error.value = message;
            throw err;
        } finally {
            isLoading.value = false;
        }
    }

    /**
     * Selects an endpoint by UUID.
     * 
     * @param uuid - The UUID of the endpoint to select
     * @validates Requirements 6.2
     */
    function selectEndpoint(uuid: string): void {
        const endpoint = endpoints.value.find(e => e.uuid === uuid);
        
        if (endpoint) {
            currentEndpoint.value = endpoint;
        } else {
            error.value = `Endpoint with UUID ${uuid} not found`;
        }
    }

    /**
     * Deletes an endpoint by UUID.
     * 
     * @param uuid - The UUID of the endpoint to delete
     * @validates Requirements 6.3
     */
    async function deleteEndpoint(uuid: string): Promise<void> {
        isLoading.value = true;
        error.value = null;
        
        try {
            await endpointsApi.deleteEndpoint(uuid);
            
            // Remove from local list
            endpoints.value = endpoints.value.filter(e => e.uuid !== uuid);
            
            // If the deleted endpoint was selected, clear selection
            if (currentEndpoint.value?.uuid === uuid) {
                // Select the first available endpoint, or null if none
                currentEndpoint.value = endpoints.value.length > 0 
                    ? endpoints.value[0] 
                    : null;
            }
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to delete endpoint';
            error.value = message;
            throw err;
        } finally {
            isLoading.value = false;
        }
    }

    /**
     * Copies the endpoint URL to clipboard.
     * 
     * Uses the Clipboard API to copy the URL and provides
     * visual feedback through the copySuccess ref.
     * 
     * @param uuid - The UUID of the endpoint whose URL to copy
     * @validates Requirements 1.3
     */
    async function copyUrl(uuid: string): Promise<void> {
        const endpoint = endpoints.value.find(e => e.uuid === uuid);
        
        if (!endpoint) {
            error.value = `Endpoint with UUID ${uuid} not found`;
            return;
        }
        
        try {
            await navigator.clipboard.writeText(endpoint.url);
            
            // Set success flag for UI feedback
            copySuccess.value = true;
            
            // Reset after a short delay
            setTimeout(() => {
                copySuccess.value = false;
            }, 2000);
        } catch (err) {
            error.value = 'Failed to copy URL to clipboard';
            throw err;
        }
    }

    /**
     * Clears the error state.
     */
    function clearError(): void {
        error.value = null;
    }

    /**
     * Updates an endpoint in the list (used for real-time updates).
     * 
     * @param updatedEndpoint - The endpoint with updated data
     */
    function updateEndpoint(updatedEndpoint: Endpoint): void {
        const index = endpoints.value.findIndex(e => e.uuid === updatedEndpoint.uuid);
        
        if (index !== -1) {
            endpoints.value[index] = updatedEndpoint;
            
            // Update current endpoint if it's the one being updated
            if (currentEndpoint.value?.uuid === updatedEndpoint.uuid) {
                currentEndpoint.value = updatedEndpoint;
            }
        }
    }

    /**
     * Increments the request count for an endpoint.
     * Called when a new request is received via WebSocket.
     * 
     * @param uuid - The UUID of the endpoint
     */
    function incrementRequestCount(uuid: string): void {
        const endpoint = endpoints.value.find(e => e.uuid === uuid);
        
        if (endpoint) {
            endpoint.requestCount += 1;
            endpoint.lastRequestAt = new Date().toISOString();
            endpoint.isActive = true;
        }
    }

    return {
        endpoints,
        currentEndpoint,
        isLoading,
        error,
        copySuccess,
        createEndpoint,
        selectEndpoint,
        deleteEndpoint,
        copyUrl,
        fetchEndpoints,
        clearError,
        updateEndpoint,
        incrementRequestCount,
    };
}

/**
 * Export additional helper functions for use by other composables.
 */
export { endpoints, currentEndpoint };
