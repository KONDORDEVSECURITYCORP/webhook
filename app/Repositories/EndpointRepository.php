<?php

declare(strict_types=1);

namespace App\Repositories;

use App\DTOs\EndpointDTO;
use App\Repositories\Contracts\EndpointRepositoryInterface;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Redis;
use Illuminate\Support\Str;

/**
 * Redis-based implementation of EndpointRepositoryInterface.
 * 
 * @validates Requirements 1.4, 6.1
 */
class EndpointRepository implements EndpointRepositoryInterface
{
    private const TTL_SECONDS = 86400; // 24 hours

    private function getEndpointKey(string $uuid): string
    {
        return "endpoints:{$uuid}";
    }

    private function getEndpointsListKey(): string
    {
        return 'endpoints:list';
    }

    public function create(?string $baseUrl = null): EndpointDTO
    {
        $uuid = (string) Str::uuid();
        $now = now()->toIso8601String();
        
        // Use the current request URL if available, otherwise fall back to config
        if ($baseUrl === null && request()) {
            $baseUrl = request()->getSchemeAndHttpHost();
        }
        $baseUrl = $baseUrl ?? config('app.url', 'http://localhost');
        $url = rtrim($baseUrl, '/') . '/hook/' . $uuid;
        
        $endpoint = new EndpointDTO(
            uuid: $uuid,
            url: $url,
            createdAt: $now,
            requestCount: 0,
            lastRequestAt: null,
            isActive: true,
        );
        
        $endpointKey = $this->getEndpointKey($uuid);
        $listKey = $this->getEndpointsListKey();
        
        Redis::set($endpointKey, $endpoint->toJson());
        Redis::expire($endpointKey, self::TTL_SECONDS);
        Redis::sadd($listKey, $uuid);
        Redis::expire($listKey, self::TTL_SECONDS);
        
        return $endpoint;
    }

    public function find(string $uuid): ?EndpointDTO
    {
        $json = Redis::get($this->getEndpointKey($uuid));
        
        if ($json === null) {
            return null;
        }
        
        try {
            return EndpointDTO::fromJson($json);
        } catch (\JsonException $e) {
            return null;
        }
    }

    public function getAll(): Collection
    {
        $uuids = Redis::smembers($this->getEndpointsListKey());
        
        if (empty($uuids)) {
            return collect();
        }
        
        $endpoints = collect();
        
        foreach ($uuids as $uuid) {
            $endpoint = $this->find($uuid);
            if ($endpoint !== null) {
                $endpoints->push($endpoint);
            }
        }
        
        return $endpoints->sortByDesc(fn (EndpointDTO $e) => $e->createdAt)->values();
    }

    public function delete(string $uuid): bool
    {
        if (!$this->exists($uuid)) {
            return false;
        }
        
        Redis::del($this->getEndpointKey($uuid));
        Redis::srem($this->getEndpointsListKey(), $uuid);
        
        return true;
    }

    public function updateLastRequestAt(string $uuid, string $timestamp): bool
    {
        $endpoint = $this->find($uuid);
        
        if ($endpoint === null) {
            return false;
        }
        
        $updatedEndpoint = $endpoint->withLastRequestAt($timestamp);
        
        Redis::set($this->getEndpointKey($uuid), $updatedEndpoint->toJson());
        Redis::expire($this->getEndpointKey($uuid), self::TTL_SECONDS);
        
        return true;
    }

    public function incrementRequestCount(string $uuid): bool
    {
        $endpoint = $this->find($uuid);
        
        if ($endpoint === null) {
            return false;
        }
        
        $updatedEndpoint = $endpoint->withRequestCount($endpoint->requestCount + 1);
        
        Redis::set($this->getEndpointKey($uuid), $updatedEndpoint->toJson());
        Redis::expire($this->getEndpointKey($uuid), self::TTL_SECONDS);
        
        return true;
    }

    public function exists(string $uuid): bool
    {
        return (bool) Redis::exists($this->getEndpointKey($uuid));
    }
}
