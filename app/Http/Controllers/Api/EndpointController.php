<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Repositories\Contracts\EndpointRepositoryInterface;
use App\Repositories\Contracts\RequestRepositoryInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

/**
 * Controller for managing webhook endpoints.
 * 
 * @validates Requirements 1.1, 1.2, 6.1, 6.3
 */
class EndpointController
{
    public function __construct(
        private readonly EndpointRepositoryInterface $endpointRepository,
        private readonly RequestRepositoryInterface $requestRepository,
    ) {}

    public function create(): JsonResponse
    {
        $endpoint = $this->endpointRepository->create();

        return response()->json([
            'data' => $endpoint->toArray(),
        ], 201);
    }

    public function index(): JsonResponse
    {
        $endpoints = $this->endpointRepository->getAll();

        return response()->json([
            'data' => $endpoints->map(fn ($endpoint) => $endpoint->toArray())->values()->all(),
        ]);
    }

    public function show(string $uuid): JsonResponse
    {
        if (!Str::isUuid($uuid)) {
            return response()->json(['error' => 'Invalid endpoint UUID'], 400);
        }

        $endpoint = $this->endpointRepository->find($uuid);

        if ($endpoint === null) {
            return response()->json(['error' => 'Endpoint not found'], 404);
        }

        return response()->json(['data' => $endpoint->toArray()]);
    }

    public function destroy(string $uuid): JsonResponse
    {
        if (!Str::isUuid($uuid)) {
            return response()->json(['error' => 'Invalid endpoint UUID'], 400);
        }

        $endpoint = $this->endpointRepository->find($uuid);

        if ($endpoint === null) {
            return response()->json(['error' => 'Endpoint not found'], 404);
        }

        $this->requestRepository->deleteByEndpoint($uuid);
        $this->endpointRepository->delete($uuid);

        return response()->json(['message' => 'Endpoint deleted successfully']);
    }
}
