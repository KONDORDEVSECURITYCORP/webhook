<?php

declare(strict_types=1);

namespace App\Repositories\Contracts;

use App\DTOs\EndpointDTO;
use Illuminate\Support\Collection;

/**
 * Interface for endpoint repository operations.
 * 
 * @validates Requirements 1.4, 6.1
 */
interface EndpointRepositoryInterface
{
    /**
     * Create a new endpoint with a unique UUID v4.
     */
    public function create(?string $baseUrl = null): EndpointDTO;

    /**
     * Find an endpoint by its UUID.
     */
    public function find(string $uuid): ?EndpointDTO;

    /**
     * Get all endpoints.
     * 
     * @return Collection<int, EndpointDTO>
     */
    public function getAll(): Collection;

    /**
     * Delete an endpoint by its UUID.
     */
    public function delete(string $uuid): bool;

    /**
     * Update the lastRequestAt timestamp for an endpoint.
     */
    public function updateLastRequestAt(string $uuid, string $timestamp): bool;

    /**
     * Increment the request count for an endpoint.
     */
    public function incrementRequestCount(string $uuid): bool;

    /**
     * Check if an endpoint exists.
     */
    public function exists(string $uuid): bool;
}
