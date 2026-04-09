<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

/**
 * New Request Received Event
 *
 * This event is broadcast when a new webhook request is captured by an endpoint.
 * It notifies all connected clients subscribed to the endpoint's private channel
 * so they can update their UI in real-time.
 *
 * @see Design Document: WebSocket Events - NewRequestEvent
 */
class NewRequestReceived implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    /**
     * The UUID of the endpoint that received the request.
     */
    public string $endpointUuid;

    /**
     * The captured request data.
     */
    public array $request;

    /**
     * Create a new event instance.
     *
     * @param string $endpointUuid The UUID of the endpoint
     * @param array $request The captured request data (CapturedRequest structure)
     */
    public function __construct(string $endpointUuid, array $request)
    {
        $this->endpointUuid = $endpointUuid;
        $this->request = $request;
    }

    /**
     * Get the channels the event should broadcast on.
     *
     * @return array<int, \Illuminate\Broadcasting\Channel>
     */
    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('endpoint.' . $this->endpointUuid),
        ];
    }

    /**
     * The event's broadcast name.
     *
     * @return string
     */
    public function broadcastAs(): string
    {
        return 'new_request';
    }

    /**
     * Get the data to broadcast.
     *
     * @return array<string, mixed>
     */
    public function broadcastWith(): array
    {
        return [
            'type' => 'new_request',
            'endpointUuid' => $this->endpointUuid,
            'request' => $this->request,
        ];
    }
}
