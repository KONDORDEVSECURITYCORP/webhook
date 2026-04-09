/**
 * API client functions for endpoint management.
 * 
 * Provides functions to interact with the backend API for creating,
 * listing, and deleting webhook endpoints.
 * 
 * @validates Requirements 1.1, 6.1, 6.3
 */

import type { Endpoint } from '../types';

/**
 * Base URL for API endpoints.
 */
const API_BASE = '/api/endpoints';

/**
 * API response wrapper interface.
 */
interface ApiResponse<T> {
    data: T;
    message?: string;
}

/**
 * Custom error class for API errors.
 */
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

/**
 * Helper function to handle API responses.
 */
async function handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
        let errorMessage = `HTTP error ${response.status}`;
        let errorResponse: unknown;
        
        try {
            errorResponse = await response.json();
            if (typeof errorResponse === 'object' && errorResponse !== null && 'error' in errorResponse) {
                errorMessage = (errorResponse as { error: string }).error;
            }
        } catch {
            // Response is not JSON, use default error message
        }
        
        throw new ApiError(errorMessage, response.status, errorResponse);
    }
    
    return response.json();
}

/**
 * Creates a new webhook endpoint.
 * 
 * @returns Promise resolving to the created endpoint
 * @throws ApiError if the request fails
 * 
 * @validates Requirements 1.1, 1.4
 */
export async function createEndpoint(): Promise<Endpoint> {
    const response = await fetch(API_BASE, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        },
    });
    
    const result = await handleResponse<ApiResponse<Endpoint>>(response);
    return result.data;
}

/**
 * Fetches all endpoints.
 * 
 * @returns Promise resolving to array of endpoints
 * @throws ApiError if the request fails
 * 
 * @validates Requirements 6.1
 */
export async function fetchEndpoints(): Promise<Endpoint[]> {
    const response = await fetch(API_BASE, {
        method: 'GET',
        headers: {
            'Accept': 'application/json',
        },
    });
    
    const result = await handleResponse<ApiResponse<Endpoint[]>>(response);
    return result.data;
}

/**
 * Fetches a single endpoint by UUID.
 * 
 * @param uuid - The UUID of the endpoint to fetch
 * @returns Promise resolving to the endpoint
 * @throws ApiError if the endpoint is not found or request fails
 */
export async function fetchEndpoint(uuid: string): Promise<Endpoint> {
    const response = await fetch(`${API_BASE}/${uuid}`, {
        method: 'GET',
        headers: {
            'Accept': 'application/json',
        },
    });
    
    const result = await handleResponse<ApiResponse<Endpoint>>(response);
    return result.data;
}

/**
 * Deletes an endpoint and all its associated requests.
 * 
 * @param uuid - The UUID of the endpoint to delete
 * @throws ApiError if the endpoint is not found or request fails
 * 
 * @validates Requirements 6.3
 */
export async function deleteEndpoint(uuid: string): Promise<void> {
    const response = await fetch(`${API_BASE}/${uuid}`, {
        method: 'DELETE',
        headers: {
            'Accept': 'application/json',
        },
    });
    
    await handleResponse<ApiResponse<null>>(response);
}
