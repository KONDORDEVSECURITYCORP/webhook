<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Events\NewRequestReceived;
use App\Repositories\Contracts\EndpointRepositoryInterface;
use App\Repositories\Contracts\RequestRepositoryInterface;
use App\Services\Contracts\RequestParserServiceInterface;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Str;

/**
 * Controller for capturing webhook requests.
 * 
 * @validates Requirements 2.1, 2.5, 3.1
 */
class WebhookController
{
    public function __construct(
        private readonly EndpointRepositoryInterface $endpointRepository,
        private readonly RequestRepositoryInterface $requestRepository,
        private readonly RequestParserServiceInterface $requestParser,
    ) {}

    public function capture(Request $request, string $uuid): Response
    {
        if (!Str::isUuid($uuid)) {
            return response('Invalid endpoint UUID', 400);
        }

        $endpoint = $this->endpointRepository->find($uuid);

        if ($endpoint === null) {
            return response('Endpoint not found', 404);
        }

        // Parse the incoming request
        $capturedRequest = $this->requestParser->parse($request, $uuid);

        // Store the request
        $this->requestRepository->store($uuid, $capturedRequest);

        // Update endpoint stats
        $this->endpointRepository->incrementRequestCount($uuid);
        $this->endpointRepository->updateLastRequestAt($uuid, $capturedRequest->timestamp);

        // Broadcast the new request event
        event(new NewRequestReceived($uuid, $capturedRequest->toArray()));

        return response('OK', 200);
    }
}
