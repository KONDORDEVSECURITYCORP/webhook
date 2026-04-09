/**
 * Unit tests for endpoints API client.
 * 
 * Tests the API client functions for endpoint management.
 * 
 * @validates Requirements 1.1, 6.1, 6.3
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { 
    createEndpoint, 
    fetchEndpoints, 
    fetchEndpoint, 
    deleteEndpoint,
    ApiError 
} from './endpoints';
import type { Endpoint } from '../types';

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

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

describe('endpoints API', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe('createEndpoint', () => {
        it('should create a new endpoint via POST request', async () => {
            const mockEndpoint = createMockEndpoint();
            mockFetch.mockResolvedValue({
                ok: true,
                json: () => Promise.resolve({ data: mockEndpoint }),
            });

            const result = await createEndpoint();

            expect(mockFetch).toHaveBeenCalledWith('/api/endpoints', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
            });
            expect(result).toEqual(mockEndpoint);
        });

        it('should throw ApiError on failure', async () => {
            mockFetch.mockResolvedValue({
                ok: false,
                status: 500,
                json: () => Promise.resolve({ error: 'Server error' }),
            });

            await expect(createEndpoint()).rejects.toThrow(ApiError);
            await expect(createEndpoint()).rejects.toThrow('Server error');
        });

        it('should handle non-JSON error responses', async () => {
            mockFetch.mockResolvedValue({
                ok: false,
                status: 500,
                json: () => Promise.reject(new Error('Not JSON')),
            });

            await expect(createEndpoint()).rejects.toThrow('HTTP error 500');
        });
    });

    describe('fetchEndpoints', () => {
        it('should fetch all endpoints via GET request', async () => {
            const mockEndpoints = [
                createMockEndpoint({ uuid: 'uuid-1' }),
                createMockEndpoint({ uuid: 'uuid-2' }),
            ];
            mockFetch.mockResolvedValue({
                ok: true,
                json: () => Promise.resolve({ data: mockEndpoints }),
            });

            const result = await fetchEndpoints();

            expect(mockFetch).toHaveBeenCalledWith('/api/endpoints', {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                },
            });
            expect(result).toEqual(mockEndpoints);
        });

        it('should return empty array when no endpoints exist', async () => {
            mockFetch.mockResolvedValue({
                ok: true,
                json: () => Promise.resolve({ data: [] }),
            });

            const result = await fetchEndpoints();

            expect(result).toEqual([]);
        });

        it('should throw ApiError on failure', async () => {
            mockFetch.mockResolvedValue({
                ok: false,
                status: 503,
                json: () => Promise.resolve({ error: 'Service unavailable' }),
            });

            await expect(fetchEndpoints()).rejects.toThrow(ApiError);
        });
    });

    describe('fetchEndpoint', () => {
        it('should fetch a single endpoint by UUID', async () => {
            const mockEndpoint = createMockEndpoint({ uuid: 'specific-uuid' });
            mockFetch.mockResolvedValue({
                ok: true,
                json: () => Promise.resolve({ data: mockEndpoint }),
            });

            const result = await fetchEndpoint('specific-uuid');

            expect(mockFetch).toHaveBeenCalledWith('/api/endpoints/specific-uuid', {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                },
            });
            expect(result).toEqual(mockEndpoint);
        });

        it('should throw ApiError with 404 when endpoint not found', async () => {
            mockFetch.mockResolvedValue({
                ok: false,
                status: 404,
                json: () => Promise.resolve({ error: 'Endpoint not found' }),
            });

            try {
                await fetchEndpoint('non-existent');
                expect.fail('Should have thrown');
            } catch (error) {
                expect(error).toBeInstanceOf(ApiError);
                expect((error as ApiError).status).toBe(404);
                expect((error as ApiError).message).toBe('Endpoint not found');
            }
        });
    });

    describe('deleteEndpoint', () => {
        it('should delete an endpoint via DELETE request', async () => {
            mockFetch.mockResolvedValue({
                ok: true,
                json: () => Promise.resolve({ data: null }),
            });

            await deleteEndpoint('delete-uuid');

            expect(mockFetch).toHaveBeenCalledWith('/api/endpoints/delete-uuid', {
                method: 'DELETE',
                headers: {
                    'Accept': 'application/json',
                },
            });
        });

        it('should throw ApiError when endpoint not found', async () => {
            mockFetch.mockResolvedValue({
                ok: false,
                status: 404,
                json: () => Promise.resolve({ error: 'Endpoint not found' }),
            });

            await expect(deleteEndpoint('non-existent')).rejects.toThrow(ApiError);
        });

        it('should throw ApiError on server error', async () => {
            mockFetch.mockResolvedValue({
                ok: false,
                status: 500,
                json: () => Promise.resolve({ error: 'Internal server error' }),
            });

            try {
                await deleteEndpoint('some-uuid');
                expect.fail('Should have thrown');
            } catch (error) {
                expect(error).toBeInstanceOf(ApiError);
                expect((error as ApiError).status).toBe(500);
            }
        });
    });

    describe('ApiError', () => {
        it('should contain status and response information', () => {
            const error = new ApiError('Test error', 400, { detail: 'Bad request' });

            expect(error.message).toBe('Test error');
            expect(error.status).toBe(400);
            expect(error.response).toEqual({ detail: 'Bad request' });
            expect(error.name).toBe('ApiError');
        });
    });
});
