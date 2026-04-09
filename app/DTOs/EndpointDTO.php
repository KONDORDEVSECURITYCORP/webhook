<?php

declare(strict_types=1);

namespace App\DTOs;

/**
 * Data Transfer Object for an endpoint.
 * 
 * @validates Requirements 1.4, 6.1
 */
final readonly class EndpointDTO
{
    public function __construct(
        public string $uuid,
        public string $url,
        public string $createdAt,
        public int $requestCount = 0,
        public ?string $lastRequestAt = null,
        public bool $isActive = true,
    ) {}

    public function toArray(): array
    {
        return [
            'uuid' => $this->uuid,
            'url' => $this->url,
            'createdAt' => $this->createdAt,
            'requestCount' => $this->requestCount,
            'lastRequestAt' => $this->lastRequestAt,
            'isActive' => $this->isActive,
        ];
    }

    public static function fromArray(array $data): self
    {
        return new self(
            uuid: $data['uuid'],
            url: $data['url'],
            createdAt: $data['createdAt'],
            requestCount: (int) ($data['requestCount'] ?? 0),
            lastRequestAt: $data['lastRequestAt'] ?? null,
            isActive: (bool) ($data['isActive'] ?? true),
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

    public function withRequestCount(int $count): self
    {
        return new self(
            uuid: $this->uuid,
            url: $this->url,
            createdAt: $this->createdAt,
            requestCount: $count,
            lastRequestAt: $this->lastRequestAt,
            isActive: $this->isActive,
        );
    }

    public function withLastRequestAt(string $timestamp): self
    {
        return new self(
            uuid: $this->uuid,
            url: $this->url,
            createdAt: $this->createdAt,
            requestCount: $this->requestCount,
            lastRequestAt: $timestamp,
            isActive: true,
        );
    }
}
