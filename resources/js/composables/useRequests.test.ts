/**
 * Unit tests for useRequests composable.
 * 
 * Tests the request management functionality including
 * fetching, selecting, filtering, and adding requests.
 * 
 * @validates Requirements 4.1, 4.2, 4.6, 5.1
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useRequests } from './useRequests';
import type { CapturedRequest, HttpMethod } from '../types';

// Mock the API module
vi.mock('../api/requests', () => ({
    fetchRequests: vi.fn(),
    fetchRequest: vi.fn(),
}));

// Import the mocked module
import * as requestsApi from '../api/requests';

// Sample request data for tests
const createMockRequest = (overrides: Partial<CapturedRequest> = {}): CapturedRequest => ({
    id: 'request-uuid-1234',
    endpointUuid: 'endpoint-uuid-1234',
    method: 'POST' as HttpMethod,
    url: 'http://localhost/hook/endpoint-uuid-1234/webhook',
    path: '/webhook',
    headers: [{ name: 'Content-Type', value: 'application/json' }],
    queryParams: [],
    formData: [],
    body: {
        type: 'json',
        content: { test: 'data' },
        raw: '{"test":"data"}',
        isValid: true,
    },
    files: [],
    clientIp: '127.0.0.1',
    contentType: 'application/json',
    contentLength: 15,
    timestamp: '2024-01-01T12:00:00.000Z',
    rawBody: '{"test":"data"}',
    ...overrides,
});

describe('useRequests', () => {
    beforeEach(() => {
        // Reset all mocks before each test
        vi.clearAllMocks();
        
        // Reset the composable state
        const { requests, selectedRequest, error, isLoading, currentFilter } = useRequests();
        requests.value = [];
        selectedRequest.value = null;
        error.value = null;
        isLoading.value = false;
        currentFilter.value = {};
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe('fetchRequests', () => {
        it('should fetch and set requests from API', async () => {
            const mockRequests = [
                createMockRequest({ id: 'req-1' }),
                createMockRequest({ id: 'req-2' }),
            ];
            vi.mocked(requestsApi.fetchRequests).mockResolvedValue(mockRequests);

            const { fetchRequests, requests } = useRequests();
            
            await fetchRequests('endpoint-uuid');

            expect(requestsApi.fetchRequests).toHaveBeenCalledWith('endpoint-uuid');
            expect(requests.value).toEqual(mockRequests);
        });

        it('should set loading state during fetch', async () => {
            let resolvePromise: (value: CapturedRequest[]) => void;
            const promise = new Promise<CapturedRequest[]>((resolve) => {
                resolvePromise = resolve;
            });
            vi.mocked(requestsApi.fetchRequests).mockReturnValue(promise);

            const { fetchRequests, isLoading } = useRequests();
            
            const fetchPromise = fetchRequests('endpoint-uuid');
            expect(isLoading.value).toBe(true);
            
            resolvePromise!([]);
            await fetchPromise;
            
            expect(isLoading.value).toBe(false);
        });

        it('should set error on API failure', async () => {
            const errorMessage = 'Network error';
            vi.mocked(requestsApi.fetchRequests).mockRejectedValue(new Error(errorMessage));

            const { fetchRequests, error, isLoading } = useRequests();
            
            await expect(fetchRequests('endpoint-uuid')).rejects.toThrow(errorMessage);
            expect(error.value).toBe(errorMessage);
            expect(isLoading.value).toBe(false);
        });
    });

    describe('selectRequest', () => {
        it('should select a request by ID', () => {
            const request1 = createMockRequest({ id: 'req-1' });
            const request2 = createMockRequest({ id: 'req-2' });

            const { selectRequest, requests, selectedRequest } = useRequests();
            requests.value = [request1, request2];
            
            selectRequest('req-2');

            expect(selectedRequest.value).toEqual(request2);
        });

        it('should set error when request not found', () => {
            const { selectRequest, requests, error } = useRequests();
            requests.value = [];
            
            selectRequest('non-existent-id');

            expect(error.value).toContain('non-existent-id');
            expect(error.value).toContain('not found');
        });
    });

    describe('filterRequests', () => {
        it('should filter requests by HTTP method', () => {
            const getRequest = createMockRequest({ id: 'get-req', method: 'GET' });
            const postRequest = createMockRequest({ id: 'post-req', method: 'POST' });
            const putRequest = createMockRequest({ id: 'put-req', method: 'PUT' });

            const { filterRequests, requests, filteredRequests } = useRequests();
            requests.value = [getRequest, postRequest, putRequest];
            
            filterRequests({ method: 'POST' });

            expect(filteredRequests.value).toHaveLength(1);
            expect(filteredRequests.value[0].id).toBe('post-req');
        });

        it('should filter requests by search term in path', () => {
            const webhookRequest = createMockRequest({ id: 'webhook-req', path: '/webhook/test' });
            const apiRequest = createMockRequest({ id: 'api-req', path: '/api/data' });

            const { filterRequests, requests, filteredRequests } = useRequests();
            requests.value = [webhookRequest, apiRequest];
            
            filterRequests({ search: 'webhook' });

            expect(filteredRequests.value).toHaveLength(1);
            expect(filteredRequests.value[0].id).toBe('webhook-req');
        });

        it('should filter requests by search term in body', () => {
            const request1 = createMockRequest({ 
                id: 'req-1', 
                path: '/test',
                body: { type: 'json', content: {}, raw: '{"event":"payment"}', isValid: true }
            });
            const request2 = createMockRequest({ 
                id: 'req-2', 
                path: '/test',
                body: { type: 'json', content: {}, raw: '{"event":"order"}', isValid: true }
            });

            const { filterRequests, requests, filteredRequests } = useRequests();
            requests.value = [request1, request2];
            
            filterRequests({ search: 'payment' });

            expect(filteredRequests.value).toHaveLength(1);
            expect(filteredRequests.value[0].id).toBe('req-1');
        });

        it('should filter requests by method and search term combined', () => {
            const postWebhook = createMockRequest({ id: 'post-webhook', method: 'POST', path: '/webhook' });
            const getWebhook = createMockRequest({ id: 'get-webhook', method: 'GET', path: '/webhook' });
            const postApi = createMockRequest({ id: 'post-api', method: 'POST', path: '/api' });

            const { filterRequests, requests, filteredRequests } = useRequests();
            requests.value = [postWebhook, getWebhook, postApi];
            
            filterRequests({ method: 'POST', search: 'webhook' });

            expect(filteredRequests.value).toHaveLength(1);
            expect(filteredRequests.value[0].id).toBe('post-webhook');
        });

        it('should be case-insensitive for search', () => {
            const request = createMockRequest({ id: 'req-1', path: '/WebHook/Test' });

            const { filterRequests, requests, filteredRequests } = useRequests();
            requests.value = [request];
            
            filterRequests({ search: 'webhook' });

            expect(filteredRequests.value).toHaveLength(1);
        });

        it('should return all requests when filter is empty', () => {
            const request1 = createMockRequest({ id: 'req-1' });
            const request2 = createMockRequest({ id: 'req-2' });

            const { filterRequests, requests, filteredRequests } = useRequests();
            requests.value = [request1, request2];
            
            filterRequests({});

            expect(filteredRequests.value).toHaveLength(2);
        });
    });

    describe('filteredRequests sorting', () => {
        it('should sort requests by timestamp descending (most recent first)', () => {
            const oldRequest = createMockRequest({ 
                id: 'old-req', 
                timestamp: '2024-01-01T10:00:00.000Z' 
            });
            const newRequest = createMockRequest({ 
                id: 'new-req', 
                timestamp: '2024-01-01T12:00:00.000Z' 
            });
            const middleRequest = createMockRequest({ 
                id: 'middle-req', 
                timestamp: '2024-01-01T11:00:00.000Z' 
            });

            const { requests, filteredRequests } = useRequests();
            // Add in random order
            requests.value = [oldRequest, newRequest, middleRequest];

            expect(filteredRequests.value[0].id).toBe('new-req');
            expect(filteredRequests.value[1].id).toBe('middle-req');
            expect(filteredRequests.value[2].id).toBe('old-req');
        });
    });

    describe('clearFilter', () => {
        it('should clear the current filter', () => {
            const { filterRequests, clearFilter, currentFilter } = useRequests();
            
            filterRequests({ method: 'POST', search: 'test' });
            expect(currentFilter.value.method).toBe('POST');
            
            clearFilter();
            
            expect(currentFilter.value).toEqual({});
        });
    });

    describe('addRequest', () => {
        it('should add a new request to the beginning of the list', () => {
            const existingRequest = createMockRequest({ id: 'existing-req' });
            const newRequest = createMockRequest({ id: 'new-req' });

            const { addRequest, requests } = useRequests();
            requests.value = [existingRequest];
            
            addRequest(newRequest);

            expect(requests.value).toHaveLength(2);
            expect(requests.value[0].id).toBe('new-req');
            expect(requests.value[1].id).toBe('existing-req');
        });

        it('should add request to empty list', () => {
            const newRequest = createMockRequest({ id: 'first-req' });

            const { addRequest, requests } = useRequests();
            
            addRequest(newRequest);

            expect(requests.value).toHaveLength(1);
            expect(requests.value[0].id).toBe('first-req');
        });
    });

    describe('clearRequests', () => {
        it('should clear all requests', () => {
            const request = createMockRequest();

            const { clearRequests, requests } = useRequests();
            requests.value = [request];
            
            clearRequests();

            expect(requests.value).toHaveLength(0);
        });

        it('should clear selected request', () => {
            const request = createMockRequest();

            const { clearRequests, requests, selectedRequest } = useRequests();
            requests.value = [request];
            selectedRequest.value = request;
            
            clearRequests();

            expect(selectedRequest.value).toBeNull();
        });

        it('should clear current filter', () => {
            const { clearRequests, filterRequests, currentFilter } = useRequests();
            filterRequests({ method: 'POST' });
            
            clearRequests();

            expect(currentFilter.value).toEqual({});
        });
    });

    describe('clearError', () => {
        it('should clear the error state', () => {
            const { clearError, error } = useRequests();
            error.value = 'Some error';
            
            clearError();

            expect(error.value).toBeNull();
        });
    });

    describe('date filtering', () => {
        it('should filter requests by dateFrom', () => {
            const oldRequest = createMockRequest({ 
                id: 'old-req', 
                timestamp: '2024-01-01T10:00:00.000Z' 
            });
            const newRequest = createMockRequest({ 
                id: 'new-req', 
                timestamp: '2024-01-15T12:00:00.000Z' 
            });

            const { filterRequests, requests, filteredRequests } = useRequests();
            requests.value = [oldRequest, newRequest];
            
            filterRequests({ dateFrom: '2024-01-10T00:00:00.000Z' });

            expect(filteredRequests.value).toHaveLength(1);
            expect(filteredRequests.value[0].id).toBe('new-req');
        });

        it('should filter requests by dateTo', () => {
            const oldRequest = createMockRequest({ 
                id: 'old-req', 
                timestamp: '2024-01-01T10:00:00.000Z' 
            });
            const newRequest = createMockRequest({ 
                id: 'new-req', 
                timestamp: '2024-01-15T12:00:00.000Z' 
            });

            const { filterRequests, requests, filteredRequests } = useRequests();
            requests.value = [oldRequest, newRequest];
            
            filterRequests({ dateTo: '2024-01-10T00:00:00.000Z' });

            expect(filteredRequests.value).toHaveLength(1);
            expect(filteredRequests.value[0].id).toBe('old-req');
        });

        it('should filter requests by date range', () => {
            const earlyRequest = createMockRequest({ 
                id: 'early-req', 
                timestamp: '2024-01-01T10:00:00.000Z' 
            });
            const middleRequest = createMockRequest({ 
                id: 'middle-req', 
                timestamp: '2024-01-15T12:00:00.000Z' 
            });
            const lateRequest = createMockRequest({ 
                id: 'late-req', 
                timestamp: '2024-01-30T12:00:00.000Z' 
            });

            const { filterRequests, requests, filteredRequests } = useRequests();
            requests.value = [earlyRequest, middleRequest, lateRequest];
            
            filterRequests({ 
                dateFrom: '2024-01-10T00:00:00.000Z',
                dateTo: '2024-01-20T00:00:00.000Z'
            });

            expect(filteredRequests.value).toHaveLength(1);
            expect(filteredRequests.value[0].id).toBe('middle-req');
        });
    });
});
