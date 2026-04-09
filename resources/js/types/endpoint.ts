/**
 * Endpoint interface representing a unique URL for receiving webhooks.
 * 
 * @validates Requirements 1.4, 6.1
 */
export interface Endpoint {
    /** UUID v4 único del endpoint */
    uuid: string;
    /** URL completa del endpoint */
    url: string;
    /** ISO 8601 timestamp de creación */
    createdAt: string;
    /** Número de requests recibidos */
    requestCount: number;
    /** Timestamp del último request (null si no ha recibido ninguno) */
    lastRequestAt: string | null;
    /** Si ha recibido requests en las últimas 24 horas */
    isActive: boolean;
}
