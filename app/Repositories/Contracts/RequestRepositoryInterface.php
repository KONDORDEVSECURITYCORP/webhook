<?php

declare(strict_types=1);

namespace App\Repositories\Contracts;

use App\DTOs\CapturedRequestDTO;
use Illuminate\Support\Collection;

/**
 * Interface for request repository operations.
 * 
 * @validates Requirements 7.1, 7.2, 7.3
 */
interface RequestRepositoryInterface
{
    /**
     * Store a captured request with TTL of 24 hours.
     * If the endpoint has more than 100 requests, removes the oldest ones.
     */
    public function store(string $endpointUuid, CapturedRequestDTO $request): void;

    /**
     * Get all requests for an endpoint, ordered by timestamp descending.
     * 
     * @return Collection<int, CapturedRequestDTO>
     */
    public function getByEndpoint(string $endpointUuid): Collection;

    /**
     * Find a specific request by endpoint UUID and request ID.
     */
    public function find(string $endpointUuid, string $requestId): ?CapturedRequestDTO;

    /**
     * Delete all requests for an endpoint.
     */
    public function deleteByEndpoint(string $endpointUuid): void;

    /**
     * Count the number of requests for an endpoint.
     */
    public function countByEndpoint(string $endpointUuid): int;
}
