<?php

/**
 * Broadcast Channels
 *
 * This file defines the authorization callbacks for private and presence channels
 * used by the Webhook Tester application. Each endpoint has its own private channel
 * for real-time notifications.
 *
 * @see https://laravel.com/docs/11.x/broadcasting#defining-authorization-callbacks
 */

use Illuminate\Support\Facades\Broadcast;
use Illuminate\Support\Facades\Redis;

/*
|--------------------------------------------------------------------------
| Private Endpoint Channel
|--------------------------------------------------------------------------
|
| This channel is used to broadcast real-time events for a specific endpoint.
| Events include:
| - NewRequestReceived: When a new webhook request is captured
| - EndpointDeleted: When an endpoint is deleted
|
| Channel format: private-endpoint.{uuid}
|
| Authorization: The channel is authorized if the endpoint exists in Redis.
| Since this is a public webhook testing tool without user authentication,
| we only verify that the endpoint UUID is valid and exists.
|
*/

Broadcast::channel('endpoint.{uuid}', function ($user, string $uuid) {
    // Validate UUID format (UUID v4)
    if (!preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i', $uuid)) {
        return false;
    }

    // Check if the endpoint exists in Redis
    // The endpoint key format is: endpoints:{uuid}
    $endpointKey = "endpoints:{$uuid}";
    
    return Redis::exists($endpointKey) > 0;
});

/*
|--------------------------------------------------------------------------
| Connection Status Channel
|--------------------------------------------------------------------------
|
| This channel is used to broadcast connection status events to all clients.
| This is a public channel that doesn't require authentication.
|
| Events include:
| - ConnectionStatusEvent: Server-side connection status updates
|
*/

Broadcast::channel('connection-status', function () {
    // Public channel - always authorized
    return true;
});
