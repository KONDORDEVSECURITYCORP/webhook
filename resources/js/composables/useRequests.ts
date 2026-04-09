/**
 * Composable for managing captured webhook requests.
 * 
 * @validates Requirements 4.1, 4.2, 4.6, 5.1
 */

import { ref, computed, type Ref, type ComputedRef } from 'vue';
import type { CapturedRequest, RequestFilter } from '../types';
import * as requestsApi from '../api/requests';

export interface UseRequests {
    requests: Ref<CapturedRequest[]>;
    selectedRequest: Ref<CapturedRequest | null>;
    isLoading: Ref<boolean>;
    error: Ref<string | null>;
    currentFilter: Ref<RequestFilter>;
    filteredRequests: ComputedRef<CapturedRequest[]>;
    fetchRequests: (endpointUuid: string) => Promise<void>;
    selectRequest: (requestId: string) => void;
    filterRequests: (filter: RequestFilter) => void;
    clearFilter: () => void;
    addRequest: (request: CapturedRequest) => void;
    clearRequests: () => void;
    clearError: () => void;
}

const requests = ref<CapturedRequest[]>([]);
const selectedRequest = ref<CapturedRequest | null>(null);
const isLoading = ref(false);
const error = ref<string | null>(null);
const currentFilter = ref<RequestFilter>({});

function matchesFilter(request: CapturedRequest, filter: RequestFilter): boolean {
    if (filter.method && request.method !== filter.method) return false;
    
    if (filter.search?.trim()) {
        const searchLower = filter.search.toLowerCase();
        const pathMatches = request.path.toLowerCase().includes(searchLower);
        const bodyMatches = request.body.raw.toLowerCase().includes(searchLower);
        if (!pathMatches && !bodyMatches) return false;
    }
    
    if (filter.dateFrom && new Date(request.timestamp) < new Date(filter.dateFrom)) return false;
    if (filter.dateTo && new Date(request.timestamp) > new Date(filter.dateTo)) return false;
    
    return true;
}

export function useRequests(): UseRequests {
    const filteredRequests = computed<CapturedRequest[]>(() => {
        let result = requests.value;
        
        if (currentFilter.value.method || currentFilter.value.search || 
            currentFilter.value.dateFrom || currentFilter.value.dateTo) {
            result = result.filter(req => matchesFilter(req, currentFilter.value));
        }
        
        return [...result].sort((a, b) => 
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
    });

    async function fetchRequests(endpointUuid: string): Promise<void> {
        isLoading.value = true;
        error.value = null;
        
        try {
            requests.value = await requestsApi.fetchRequests(endpointUuid);
        } catch (err) {
            error.value = err instanceof Error ? err.message : 'Failed to fetch requests';
            throw err;
        } finally {
            isLoading.value = false;
        }
    }

    function selectRequest(requestId: string): void {
        const request = requests.value.find(r => r.id === requestId);
        if (request) {
            selectedRequest.value = request;
        } else {
            error.value = `Request with ID ${requestId} not found`;
        }
    }

    function filterRequests(filter: RequestFilter): void {
        currentFilter.value = { ...filter };
    }

    function clearFilter(): void {
        currentFilter.value = {};
    }

    function addRequest(request: CapturedRequest): void {
        requests.value = [request, ...requests.value];
    }

    function clearRequests(): void {
        requests.value = [];
        selectedRequest.value = null;
        currentFilter.value = {};
    }

    function clearError(): void {
        error.value = null;
    }

    return {
        requests,
        selectedRequest,
        isLoading,
        error,
        currentFilter,
        filteredRequests,
        fetchRequests,
        selectRequest,
        filterRequests,
        clearFilter,
        addRequest,
        clearRequests,
        clearError,
    };
}

export { requests, selectedRequest };
