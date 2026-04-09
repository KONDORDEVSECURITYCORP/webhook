import type { CapturedRequest } from './request';

/**
 * WebSocket event types.
 */
export type WebSocketEventType = 'new_request' | 'endpoint_deleted' | 'connection_status';

/**
 * Connection status values.
 */
export type ConnectionStatus = 'connected' | 'disconnected' | 'reconnecting';

/**
 * Event emitted when a new request is captured.
 * 
 * @validates Requirements 3.1, 3.2
 */
export interface NewRequestEvent {
    type: 'new_request';
    /** UUID of the endpoint that received the request */
    endpointUuid: string;
    /** The captured request data */
    request: CapturedRequest;
}

/**
 * Event emitted when an endpoint is deleted.
 * 
 * @validates Requirements 6.3
 */
export interface EndpointDeletedEvent {
    type: 'endpoint_deleted';
    /** UUID of the deleted endpoint */
    endpointUuid: string;
}

/**
 * Event emitted when WebSocket connection status changes.
 * 
 * @validates Requirements 3.4
 */
export interface ConnectionStatusEvent {
    type: 'connection_status';
    /** Current connection status */
    status: ConnectionStatus;
}

/**
 * Union type for all WebSocket events.
 */
export type WebSocketEvent = NewRequestEvent | EndpointDeletedEvent | ConnectionStatusEvent;
