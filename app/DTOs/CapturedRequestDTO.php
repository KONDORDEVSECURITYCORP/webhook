<?php

declare(strict_types=1);

namespace App\DTOs;

use App\Enums\HttpMethod;

/**
 * Data Transfer Object for a captured HTTP request.
 * 
 * @validates Requirements 2.1, 5.1
 */
final readonly class CapturedRequestDTO
{
    public function __construct(
        public string $id,
        public string $endpointUuid,
        public HttpMethod $method,
        public string $url,
        public string $path,
        public array $headers,
        public array $queryParams,
        public array $formData,
        public array $body,
        public array $files,
        public string $clientIp,
        public string $contentType,
        public int $contentLength,
        public string $timestamp,
        public string $rawBody,
    ) {}

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'endpointUuid' => $this->endpointUuid,
            'method' => $this->method->value,
            'url' => $this->url,
            'path' => $this->path,
            'headers' => $this->headers,
            'queryParams' => $this->queryParams,
            'formData' => $this->formData,
            'body' => $this->body,
            'files' => $this->files,
            'clientIp' => $this->clientIp,
            'contentType' => $this->contentType,
            'contentLength' => $this->contentLength,
            'timestamp' => $this->timestamp,
            'rawBody' => $this->rawBody,
        ];
    }

    public static function fromArray(array $data): self
    {
        return new self(
            id: $data['id'],
            endpointUuid: $data['endpointUuid'],
            method: $data['method'] instanceof HttpMethod ? $data['method'] : HttpMethod::from($data['method']),
            url: $data['url'],
            path: $data['path'],
            headers: $data['headers'] ?? [],
            queryParams: $data['queryParams'] ?? [],
            formData: $data['formData'] ?? [],
            body: $data['body'] ?? ['type' => 'empty', 'content' => null, 'raw' => '', 'isValid' => true],
            files: $data['files'] ?? [],
            clientIp: $data['clientIp'] ?? '',
            contentType: $data['contentType'] ?? '',
            contentLength: (int) ($data['contentLength'] ?? 0),
            timestamp: $data['timestamp'],
            rawBody: $data['rawBody'] ?? '',
        );
    }

    public function toJson(): string
    {
        return json_encode($this->toArray(), JSON_THROW_ON_ERROR);
    }

    public static function fromJson(string $json): self
    {
        $data = json_decode($json, true, 512, JSON_THROW_ON_ERROR);
        return self::fromArray($data);
    }
}
