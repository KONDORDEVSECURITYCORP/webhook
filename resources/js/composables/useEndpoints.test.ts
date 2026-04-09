/**
 * Unit tests for useEndpoints composable.
 * 
 * Tests the endpoint management functionality including
 * creating, selecting, deleting, and copying endpoint URLs.
 * 
 * @validates Requirements 1.1, 1.3, 6.1, 6.2, 6.3
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useEndpoints } from './useEndpoints';
import type { Endpoint } from '../types';

// Mock the API module
vi.mock('../api/endpoints', () => ({
    createEndpoint: vi.fn(),
    fetchEndpoints: vi.fn(),
    fetchEndpoint: vi.fn(),
    deleteEndpoint: vi.fn(),
}));

// Import the mocked module
import * as endpointsApi from '../api/endpoints';

// Mock clipboard API
const mockClipboard = {
    writeText: vi.fn(),
};

// Sample endpoint data for tests
const createMockEndpoint = (overrides: Partial<Endpoint> = {}): Endpoint => ({
    uuid: 'test-uuid-1234',
    url: 'http://localhost/hook/test-uuid-1234',
    createdAt: '2024-01-01T00:00:00.000Z',
    requestCount: 0,
    lastRequestAt: null,
    isActive: false,
    ...overrides,
});

describe('useEndpoints', () => {
    beforeEach(() => {
        // Reset all mocks before each test
        vi.clearAllMocks();
        
        // Setup clipboard mock
        Object.assign(navigator, {
            clipboard: mockClipboard,
        });
        
        // Reset the composable state by getting a fresh instance
        // and clearing the endpoints
        const { endpoints, currentEndpoint, error, isLoading, copySuccess } = useEndpoints();
        endpoints.value = [];
        currentEndpoint.value = null;
        error.value = null;
        isLoading.value = false;
        copySuccess.value = false;
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe('createEndpoint', () => {
        it('should create a new endpoint and add it to the list', async () => {
            const mockEndpoint = createMockEndpoint();
            vi.mocked(endpointsApi.createEndpoint).mockResolvedValue(mockEndpoint);

            const { createEndpoint, endpoints, currentEndpoint } = useEndpoints();
            
            const result = await createEndpoint();

            expect(endpointsApi.createEndpoint).toHaveBeenCalledOnce();
            expect(result).toEqual(mockEndpoint);
            expect(endpoints.value).toContainEqual(mockEndpoint);
            expect(currentEndpoint.value).toEqual(mockEndpoint);
        });

        it('should add new endpoint at the beginning of the list', async () => {
            const existingEndpoint = createMockEndpoint({ uuid: 'existing-uuid' });
            const newEndpoint = createMockEndpoint({ uuid: 'new-uuid' });
            
            vi.mocked(endpointsApi.createEndpoint).mockResolvedValue(newEndpoint);

            const { createEndpoint, endpoints } = useEndpoints();
            endpoints.value = [existingEndpoint];
            
            await createEndpoint();

            expect(endpoints.value[0]).toEqual(newEndpoint);
            expect(endpoints.value[1]).toEqual(existingEndpoint);
        });

        it('should set loading state during creation', async () => {
            const mockEndpoint = createMockEndpoint();
            let resolvePromise: (value: Endpoint) => void;
            const promise = new Promise<Endpoint>((resolve) => {
                resolvePromise = resolve;
            });
            vi.mocked(endpointsApi.createEndpoint).mockReturnValue(promise);

            const { createEndpoint, isLoading } = useEndpoints();
            
            const createPromise = createEndpoint();
            expect(isLoading.value).toBe(true);
            
            resolvePromise!(mockEndpoint);
            await createPromise;
            
            expect(isLoading.value).toBe(false);
        });

        it('should set error on API failure', async () => {
            const errorMessage = 'Network error';
            vi.mocked(endpointsApi.createEndpoint).mockRejectedValue(new Error(errorMessage));

            const { createEndpoint, error, isLoading } = useEndpoints();
            
            await expect(createEndpoint()).rejects.toThrow(errorMessage);
            expect(error.value).toBe(errorMessage);
            expect(isLoading.value).toBe(false);
        });
    });

    describe('selectEndpoint', () => {
        it('should select an endpoint by UUID', () => {
            const endpoint1 = createMockEndpoint({ uuid: 'uuid-1' });
            const endpoint2 = createMockEndpoint({ uuid: 'uuid-2' });

            const { selectEndpoint, endpoints, currentEndpoint } = useEndpoints();
            endpoints.value = [endpoint1, endpoint2];
            
            selectEndpoint('uuid-2');

            expect(currentEndpoint.value).toEqual(endpoint2);
        });

        it('should set error when endpoint not found', () => {
            const { selectEndpoint, endpoints, error } = useEndpoints();
            endpoints.value = [];
            
            selectEndpoint('non-existent-uuid');

            expect(error.value).toContain('non-existent-uuid');
            expect(error.value).toContain('not found');
        });
    });

    describe('deleteEndpoint', () => {
        it('should delete an endpoint and remove it from the list', async () => {
            const endpoint = createMockEndpoint({ uuid: 'to-delete' });
            vi.mocked(endpointsApi.deleteEndpoint).mockResolvedValue(undefined);

            const { deleteEndpoint, endpoints } = useEndpoints();
            endpoints.value = [endpoint];
            
            await deleteEndpoint('to-delete');

            expect(endpointsApi.deleteEndpoint).toHaveBeenCalledWith('to-delete');
            expect(endpoints.value).not.toContain(endpoint);
            expect(endpoints.value).toHaveLength(0);
        });

        it('should select first available endpoint after deleting current', async () => {
            const endpoint1 = createMockEndpoint({ uuid: 'uuid-1' });
            const endpoint2 = createMockEndpoint({ uuid: 'uuid-2' });
            vi.mocked(endpointsApi.deleteEndpoint).mockResolvedValue(undefined);

            const { deleteEndpoint, endpoints, currentEndpoint } = useEndpoints();
            endpoints.value = [endpoint1, endpoint2];
            currentEndpoint.value = endpoint1;
            
            await deleteEndpoint('uuid-1');

            expect(currentEndpoint.value).toEqual(endpoint2);
        });

        it('should set currentEndpoint to null when deleting last endpoint', async () => {
            const endpoint = createMockEndpoint({ uuid: 'last-one' });
            vi.mocked(endpointsApi.deleteEndpoint).mockResolvedValue(undefined);

            const { deleteEndpoint, endpoints, currentEndpoint } = useEndpoints();
            endpoints.value = [endpoint];
            currentEndpoint.value = endpoint;
            
            await deleteEndpoint('last-one');

            expect(currentEndpoint.value).toBeNull();
        });

        it('should set error on API failure', async () => {
            const errorMessage = 'Delete failed';
            vi.mocked(endpointsApi.deleteEndpoint).mockRejectedValue(new Error(errorMessage));

            const { deleteEndpoint, endpoints, error } = useEndpoints();
            endpoints.value = [createMockEndpoint()];
            
            await expect(deleteEndpoint('test-uuid-1234')).rejects.toThrow(errorMessage);
            expect(error.value).toBe(errorMessage);
        });
    });

    describe('copyUrl', () => {
        it('should copy endpoint URL to clipboard', async () => {
            const endpoint = createMockEndpoint({
                uuid: 'copy-test',
                url: 'http://localhost/hook/copy-test',
            });
            mockClipboard.writeText.mockResolvedValue(undefined);

            const { copyUrl, endpoints } = useEndpoints();
            endpoints.value = [endpoint];
            
            await copyUrl('copy-test');

            expect(mockClipboard.writeText).toHaveBeenCalledWith('http://localhost/hook/copy-test');
        });

        it('should set copySuccess flag after successful copy', async () => {
            const endpoint = createMockEndpoint();
            mockClipboard.writeText.mockResolvedValue(undefined);

            const { copyUrl, endpoints, copySuccess } = useEndpoints();
            endpoints.value = [endpoint];
            
            await copyUrl(endpoint.uuid);

            expect(copySuccess.value).toBe(true);
        });

        it('should reset copySuccess flag after timeout', async () => {
            vi.useFakeTimers();
            const endpoint = createMockEndpoint();
            mockClipboard.writeText.mockResolvedValue(undefined);

            const { copyUrl, endpoints, copySuccess } = useEndpoints();
            endpoints.value = [endpoint];
            
            await copyUrl(endpoint.uuid);
            expect(copySuccess.value).toBe(true);
            
            vi.advanceTimersByTime(2000);
            expect(copySuccess.value).toBe(false);
            
            vi.useRealTimers();
        });

        it('should set error when endpoint not found', async () => {
            const { copyUrl, endpoints, error } = useEndpoints();
            endpoints.value = [];
            
            await copyUrl('non-existent');

            expect(error.value).toContain('not found');
        });

        it('should set error on clipboard failure', async () => {
            const endpoint = createMockEndpoint();
            mockClipboard.writeText.mockRejectedValue(new Error('Clipboard error'));

            const { copyUrl, endpoints, error } = useEndpoints();
            endpoints.value = [endpoint];
            
            await expect(copyUrl(endpoint.uuid)).rejects.toThrow('Clipboard error');
            expect(error.value).toBe('Failed to copy URL to clipboard');
        });
    });

    describe('fetchEndpoints', () => {
        it('should fetch and set endpoints from API', async () => {
            const mockEndpoints = [
                createMockEndpoint({ uuid: 'uuid-1' }),
                createMockEndpoint({ uuid: 'uuid-2' }),
            ];
            vi.mocked(endpointsApi.fetchEndpoints).mockResolvedValue(mockEndpoints);

            const { fetchEndpoints, endpoints } = useEndpoints();
            
            await fetchEndpoints();

            expect(endpointsApi.fetchEndpoints).toHaveBeenCalledOnce();
            expect(endpoints.value).toEqual(mockEndpoints);
        });

        it('should set loading state during fetch', async () => {
            let resolvePromise: (value: Endpoint[]) => void;
            const promise = new Promise<Endpoint[]>((resolve) => {
                resolvePromise = resolve;
            });
            vi.mocked(endpointsApi.fetchEndpoints).mockReturnValue(promise);

            const { fetchEndpoints, isLoading } = useEndpoints();
            
            const fetchPromise = fetchEndpoints();
            expect(isLoading.value).toBe(true);
            
            resolvePromise!([]);
            await fetchPromise;
            
            expect(isLoading.value).toBe(false);
        });

        it('should set error on API failure', async () => {
            const errorMessage = 'Fetch failed';
            vi.mocked(endpointsApi.fetchEndpoints).mockRejectedValue(new Error(errorMessage));

            const { fetchEndpoints, error } = useEndpoints();
            
            await expect(fetchEndpoints()).rejects.toThrow(errorMessage);
            expect(error.value).toBe(errorMessage);
        });
    });

    describe('updateEndpoint', () => {
        it('should update an existing endpoint in the list', () => {
            const originalEndpoint = createMockEndpoint({ uuid: 'update-test', requestCount: 0 });
            const updatedEndpoint = { ...originalEndpoint, requestCount: 5 };

            const { updateEndpoint, endpoints } = useEndpoints();
            endpoints.value = [originalEndpoint];
            
            updateEndpoint(updatedEndpoint);

            expect(endpoints.value[0].requestCount).toBe(5);
        });

        it('should update currentEndpoint if it matches', () => {
            const originalEndpoint = createMockEndpoint({ uuid: 'current-test', requestCount: 0 });
            const updatedEndpoint = { ...originalEndpoint, requestCount: 10 };

            const { updateEndpoint, endpoints, currentEndpoint } = useEndpoints();
            endpoints.value = [originalEndpoint];
            currentEndpoint.value = originalEndpoint;
            
            updateEndpoint(updatedEndpoint);

            expect(currentEndpoint.value?.requestCount).toBe(10);
        });
    });

    describe('incrementRequestCount', () => {
        it('should increment request count for an endpoint', () => {
            const endpoint = createMockEndpoint({ uuid: 'increment-test', requestCount: 5 });

            const { incrementRequestCount, endpoints } = useEndpoints();
            endpoints.value = [endpoint];
            
            incrementRequestCount('increment-test');

            expect(endpoints.value[0].requestCount).toBe(6);
        });

        it('should update lastRequestAt timestamp', () => {
            const endpoint = createMockEndpoint({ uuid: 'timestamp-test', lastRequestAt: null });

            const { incrementRequestCount, endpoints } = useEndpoints();
            endpoints.value = [endpoint];
            
            incrementRequestCount('timestamp-test');

            expect(endpoints.value[0].lastRequestAt).not.toBeNull();
        });

        it('should set isActive to true', () => {
            const endpoint = createMockEndpoint({ uuid: 'active-test', isActive: false });

            const { incrementRequestCount, endpoints } = useEndpoints();
            endpoints.value = [endpoint];
            
            incrementRequestCount('active-test');

            expect(endpoints.value[0].isActive).toBe(true);
        });
    });

    describe('clearError', () => {
        it('should clear the error state', () => {
            const { clearError, error } = useEndpoints();
            error.value = 'Some error';
            
            clearError();

            expect(error.value).toBeNull();
        });
    });
});
