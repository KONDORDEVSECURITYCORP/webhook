<?php

declare(strict_types=1);

namespace App\Services;

use App\DTOs\CapturedRequestDTO;
use App\Enums\HttpMethod;
use App\Services\Contracts\RequestParserServiceInterface;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;

/**
 * Service for parsing HTTP requests into structured data.
 * 
 * @validates Requirements 2.1, 2.2, 2.3, 2.4, 2.6
 */
class RequestParserService implements RequestParserServiceInterface
{
    private const EXCLUDED_HEADERS = ['cookie', 'php-auth-user', 'php-auth-pw', 'php-auth-digest'];

    public function parse(Request $request, string $endpointUuid): CapturedRequestDTO
    {
        $rawBody = $request->getContent();
        
        return new CapturedRequestDTO(
            id: (string) Str::uuid(),
            endpointUuid: $endpointUuid,
            method: HttpMethod::fromString($request->method()),
            url: $request->fullUrl(),
            path: $request->path(),
            headers: $this->parseHeaders($request),
            queryParams: $this->parseQueryStrings($request),
            formData: $this->parseFormData($request),
            body: $this->parseBody($request),
            files: $this->parseFiles($request),
            clientIp: $this->extractClientIp($request),
            contentType: $request->header('Content-Type', ''),
            contentLength: strlen($rawBody),
            timestamp: now()->toIso8601String(),
            rawBody: $rawBody,
        );
    }

    public function parseHeaders(Request $request): array
    {
        $headers = [];
        
        foreach ($request->headers->all() as $name => $values) {
            if (in_array(strtolower($name), self::EXCLUDED_HEADERS, true)) {
                continue;
            }
            
            $value = is_array($values) ? implode(', ', $values) : (string) $values;
            $headers[] = [
                'name' => $this->formatHeaderName($name),
                'value' => $value,
            ];
        }
        
        return $headers;
    }

    public function parseQueryStrings(Request $request): array
    {
        $queryParams = [];
        
        foreach ($request->query->all() as $name => $value) {
            $queryParams[] = [
                'name' => $name,
                'value' => is_array($value) ? json_encode($value) : (string) $value,
            ];
        }
        
        return $queryParams;
    }

    public function parseFormData(Request $request): array
    {
        $formData = [];
        $contentType = strtolower($request->header('Content-Type', ''));
        
        if (!str_contains($contentType, 'application/x-www-form-urlencoded') && 
            !str_contains($contentType, 'multipart/form-data')) {
            return $formData;
        }
        
        foreach ($request->post() as $name => $value) {
            if ($request->hasFile($name)) {
                continue;
            }
            
            $formData[] = [
                'name' => $name,
                'value' => is_array($value) ? json_encode($value) : (string) $value,
            ];
        }
        
        return $formData;
    }

    public function parseFiles(Request $request): array
    {
        $files = [];
        
        foreach ($request->allFiles() as $name => $uploadedFiles) {
            $fileList = is_array($uploadedFiles) ? $uploadedFiles : [$uploadedFiles];
            
            foreach ($fileList as $file) {
                if ($file instanceof UploadedFile) {
                    $files[] = [
                        'name' => $name,
                        'originalName' => $file->getClientOriginalName(),
                        'mimeType' => $file->getClientMimeType() ?? 'application/octet-stream',
                        'size' => $file->getSize() ?? 0,
                        'extension' => $file->getClientOriginalExtension(),
                    ];
                }
            }
        }
        
        return $files;
    }

    public function parseBody(Request $request): array
    {
        $rawBody = $request->getContent();
        $contentType = strtolower($request->header('Content-Type', ''));
        
        if (empty($rawBody)) {
            return ['type' => 'empty', 'content' => null, 'raw' => '', 'isValid' => true];
        }
        
        // JSON
        if (str_contains($contentType, 'application/json') || str_contains($contentType, '+json')) {
            $decoded = json_decode($rawBody, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                return ['type' => 'json', 'content' => $decoded, 'raw' => $rawBody, 'isValid' => true];
            }
            return ['type' => 'json', 'content' => $rawBody, 'raw' => $rawBody, 'isValid' => false];
        }
        
        // XML
        if (str_contains($contentType, 'xml')) {
            libxml_use_internal_errors(true);
            $xml = simplexml_load_string($rawBody);
            libxml_clear_errors();
            return ['type' => 'xml', 'content' => $rawBody, 'raw' => $rawBody, 'isValid' => $xml !== false];
        }
        
        // HTML
        if (str_contains($contentType, 'text/html')) {
            return ['type' => 'html', 'content' => $rawBody, 'raw' => $rawBody, 'isValid' => true];
        }
        
        // Auto-detect JSON
        $trimmed = trim($rawBody);
        if (($trimmed[0] ?? '') === '{' || ($trimmed[0] ?? '') === '[') {
            $decoded = json_decode($rawBody, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                return ['type' => 'json', 'content' => $decoded, 'raw' => $rawBody, 'isValid' => true];
            }
        }
        
        return ['type' => 'text', 'content' => $rawBody, 'raw' => $rawBody, 'isValid' => true];
    }

    private function extractClientIp(Request $request): string
    {
        $forwardedFor = $request->header('X-Forwarded-For');
        if ($forwardedFor) {
            $ips = array_map('trim', explode(',', $forwardedFor));
            if (filter_var($ips[0] ?? '', FILTER_VALIDATE_IP)) {
                return $ips[0];
            }
        }
        
        $realIp = $request->header('X-Real-IP');
        if ($realIp && filter_var($realIp, FILTER_VALIDATE_IP)) {
            return $realIp;
        }
        
        return $request->ip() ?? '0.0.0.0';
    }

    private function formatHeaderName(string $name): string
    {
        return implode('-', array_map('ucfirst', explode('-', strtolower($name))));
    }
}
