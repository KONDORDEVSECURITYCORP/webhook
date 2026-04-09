/**
 * HTTP methods supported by the webhook tester.
 * 
 * @validates Requirements 2.5
 */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';

/**
 * HTTP header key-value pair.
 */
export interface Header {
    name: string;
    value: string;
}

/**
 * URL query parameter key-value pair.
 */
export interface QueryParam {
    name: string;
    value: string;
}

/**
 * Form field key-value pair.
 */
export interface FormField {
    name: string;
    value: string;
}

/**
 * Body content types supported by the system.
 */
export type BodyType = 'json' | 'text' | 'xml' | 'html' | 'binary' | 'empty';

/**
 * Request body with parsed content and metadata.
 * 
 * @validates Requirements 2.6
 */
export interface RequestBody {
    /** Type of the body content */
    type: BodyType;
    /** Parsed content (object for JSON, string for others) */
    content: unknown;
    /** Raw content as string */
    raw: string;
    /** Whether the parsing was successful */
    isValid: boolean;
}

/**
 * Metadata for uploaded files.
 * 
 * @validates Requirements 2.3
 */
export interface FileMetadata {
    /** Internal file name */
    name: string;
    /** Original file name from upload */
    originalName: string;
    /** MIME type of the file */
    mimeType: string;
    /** File size in bytes */
    size: number;
    /** File extension */
    extension: string;
}

/**
 * Complete captured HTTP request with all parsed data.
 * 
 * @validates Requirements 2.1, 5.1
 */
export interface CapturedRequest {
    /** UUID del request */
    id: string;
    /** UUID del endpoint padre */
    endpointUuid: string;
    /** HTTP method (GET, POST, PUT, etc.) */
    method: HttpMethod;
    /** URL completa con query string */
    url: string;
    /** Solo el path */
    path: string;
    /** Array de headers */
    headers: Header[];
    /** Parámetros de URL */
    queryParams: QueryParam[];
    /** Datos de formulario */
    formData: FormField[];
    /** Contenido del body */
    body: RequestBody;
    /** Metadatos de archivos */
    files: FileMetadata[];
    /** IP del cliente */
    clientIp: string;
    /** Content-Type del request */
    contentType: string;
    /** Tamaño en bytes */
    contentLength: number;
    /** ISO 8601 timestamp */
    timestamp: string;
    /** Body sin procesar */
    rawBody: string;
}

/**
 * Filter options for searching and filtering requests.
 * 
 * @validates Requirements 4.6
 */
export interface RequestFilter {
    /** Filter by HTTP method */
    method?: HttpMethod | null;
    /** Search term for path or body content */
    search?: string;
    /** Filter from date (ISO 8601) */
    dateFrom?: string;
    /** Filter to date (ISO 8601) */
    dateTo?: string;
}
