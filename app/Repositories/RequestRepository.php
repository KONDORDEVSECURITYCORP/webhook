<?php

declare(strict_types=1);

namespace App\Repositories;

use App\DTOs\CapturedRequestDTO;
use App\Repositories\Contracts\RequestRepositoryInterface;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Redis;

/**
 * Redis-based implementation of RequestRepositoryInterface.
 * 
 * Redis Storage Schema:
 * - endpoints:{uuid}:requests     -> Sorted Set of request IDs by timestamp
 * - requests:{uuid}:{requestId}   -> Hash with request data (stored as JSON)
 * 
 * TTL: 24 hours for all keys
 * Limit: 100 requests per endpoint (oldest removed when exceeded)
 * 
 * @validates Requirements 7.1, 7.2, 7.3
 */
class RequestRepository implements RequestRepositoryInterface
{
    private const TTL_SECONDS = 86400; // 24 hours
    private const MAX_REQUESTS_PER_ENDPOINT = 100;

    /**
     * Get the Redis key for the sorted set of request IDs.
     */
    private function getRequestsSetKey(string $endpointUuid): string
    {
        return "endpoints:{$endpointUuid}:requests";
    }

    /**
     * Get the Redis key for a specific request's data.
     */
    private function getRequestDataKey(string $endpointUuid, string $requestId): string
    {
        return "requests:{$endpointUuid}:{$requestId}";
    }

    /**
     * {@inheritdoc}
     */
    public function store(string $endpointUuid, CapturedRequestDTO $request): void
    {
        $setKey = $this->getRequestsSetKey($endpointUuid);
        $dataKey = $this->getRequestDataKey($endpointUuid, $request->id);
        
        // Convert timestamp to Unix timestamp for sorting
        $score = strtotime($request->timestamp);
        
        // Store the request data as JSON
        Redis::set($dataKey, $request->toJson());
        Redis::expire($dataKey, self::TTL_SECONDS);
        
        // Add request ID to the sorted set with timestamp as score
        Redis::zadd($setKey, $score, $request->id);
        Redis::expire($setKey, self::TTL_SECONDS);
        
        // Enforce the 100 request limit by removing oldest requests
        $this->enforceRequestLimit($endpointUuid);
    }

    /**
     * Enforce the maximum request limit per endpoint.
     * Removes the oldest requests if the limit is exceeded.
     */
    private function enforceRequestLimit(string $endpointUuid): void
    {
        $setKey = $this->getRequestsSetKey($endpointUuid);
        
        // Get the current count
        $count = Redis::zcard($setKey);
        
        if ($count > self::MAX_REQUESTS_PER_ENDPOINT) {
            // Calculate how many to remove
            $toRemove = $count - self::MAX_REQUESTS_PER_ENDPOINT;
            
            // Get the oldest request IDs (lowest scores = oldest timestamps)
            $oldestRequestIds = Redis::zrange($setKey, 0, $toRemove - 1);
            
            // Remove the oldest requests from the sorted set
            Redis::zremrangebyrank($setKey, 0, $toRemove - 1);
            
            // Delete the data for the removed requests
            foreach ($oldestRequestIds as $requestId) {
                $dataKey = $this->getRequestDataKey($endpointUuid, $requestId);
                Redis::del($dataKey);
            }
        }
    }

    /**
     * {@inheritdoc}
     */
    public function getByEndpoint(string $endpointUuid): Collection
    {
        $setKey = $this->getRequestsSetKey($endpointUuid);
        
        // Get all request IDs ordered by timestamp descending (highest score first)
        $requestIds = Redis::zrevrange($setKey, 0, -1);
        
        if (empty($requestIds)) {
            return collect();
        }
        
        // Fetch all request data
        $requests = collect();
        foreach ($requestIds as $requestId) {
            $dataKey = $this->getRequestDataKey($endpointUuid, $requestId);
            $json = Redis::get($dataKey);
            
            if ($json !== null) {
                try {
                    $requests->push(CapturedRequestDTO::fromJson($json));
                } catch (\JsonException $e) {
                    // Skip invalid JSON entries
                    continue;
                }
            }
        }
        
        return $requests;
    }

    /**
     * {@inheritdoc}
     */
    public function find(string $endpointUuid, string $requestId): ?CapturedRequestDTO
    {
        $setKey = $this->getRequestsSetKey($endpointUuid);
        
        // Check if the request ID exists in the sorted set
        $score = Redis::zscore($setKey, $requestId);
        
        if ($score === null) {
            return null;
        }
        
        $dataKey = $this->getRequestDataKey($endpointUuid, $requestId);
        $json = Redis::get($dataKey);
        
        if ($json === null) {
            return null;
        }
        
        try {
            return CapturedRequestDTO::fromJson($json);
        } catch (\JsonException $e) {
            return null;
        }
    }

    /**
     * {@inheritdoc}
     */
    public function deleteByEndpoint(string $endpointUuid): void
    {
        $setKey = $this->getRequestsSetKey($endpointUuid);
        
        // Get all request IDs
        $requestIds = Redis::zrange($setKey, 0, -1);
        
        // Delete all request data keys
        foreach ($requestIds as $requestId) {
            $dataKey = $this->getRequestDataKey($endpointUuid, $requestId);
            Redis::del($dataKey);
        }
        
        // Delete the sorted set
        Redis::del($setKey);
    }

    /**
     * {@inheritdoc}
     */
    public function countByEndpoint(string $endpointUuid): int
    {
        $setKey = $this->getRequestsSetKey($endpointUuid);
        
        return (int) Redis::zcard($setKey);
    }
}
