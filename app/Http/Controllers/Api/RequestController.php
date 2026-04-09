<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Repositories\Contracts\EndpointRepositoryInterface;
use App\Repositories\Contracts\RequestRepositoryInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

/**
 * Controller for managing captured requests.
 * 
 * @validates Requirements 4.1, 4.2, 5.1
 */
class RequestController
{
    public function __construct(
        private readonly EndpointRepositoryInterface $endpointRepository,
        private readonly RequestRepositoryInterface $requestRepository,
    ) {}

    public function index(string $uuid): JsonResponse
    {
        if (!Str::isUuid($uuid)) {
            return response()->json(['error' => 'Invalid endpoint UUID'], 400);
        }

        $endpoint = $this->endpointRepository->find($uuid);

        if ($endpoint === null) {
            return response()->json(['error' => 'Endpoint not found'], 404);
        }

        $requests = $this->requestRepository->getByEndpoint($uuid);

        return response()->json([
            'data' => $requests->map(fn ($request) => $request->toArray())->values()->all(),
        ]);
    }

    public function show(string $uuid, string $requestId): JsonResponse
    {
        if (!Str::isUuid($uuid)) {
            return response()->json(['error' => 'Invalid endpoint UUID'], 400);
        }

        $endpoint = $this->endpointRepository->find($uuid);

        if ($endpoint === null) {
            return response()->json(['error' => 'Endpoint not found'], 404);
        }

        $request = $this->requestRepository->find($uuid, $requestId);

        if ($request === null) {
            return response()->json(['error' => 'Request not found'], 404);
        }

        return response()->json(['data' => $request->toArray()]);
    }
}
