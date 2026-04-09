/**
 * API client functions for request management.
 * 
 * @validates Requirements 4.1, 4.2, 5.1
 */

import type { CapturedRequest } from '../types';

interface ApiResponse<T> {
    data: T;
}

export class ApiError extends Error {
    constructor(
        message: string,
        public readonly status: number,
        public readonly response?: unknown
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

async function handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
        let errorMessage = `HTTP error ${response.status}`;
        try {
            const errorResponse = await response.json();
            if (errorResponse?.error) {
                errorMessage = errorResponse.error;
            }
        } catch {}
        throw new ApiError(errorMessage, response.status);
    }
    return response.json();
}

export async function fetchRequests(endpointUuid: string): Promise<CapturedRequest[]> {
    const response = await fetch(`/api/endpoints/${endpointUuid}/requests`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
    });
    const result = await handleResponse<ApiResponse<CapturedRequest[]>>(response);
    return result.data;
}

export async function fetchRequest(endpointUuid: string, requestId: string): Promise<CapturedRequest> {
    const response = await fetch(`/api/endpoints/${endpointUuid}/requests/${requestId}`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
    });
    const result = await handleResponse<ApiResponse<CapturedRequest>>(response);
    return result.data;
}
