<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

/**
 * Endpoint Deleted Event
 *
 * This event is broadcast when an endpoint is deleted. It notifies all connected
 * clients subscribed to the endpoint's private channel so they can handle the
 * deletion appropriately (e.g., redirect to create a new endpoint).
 *
 * @see Design Document: WebSocket Events - EndpointDeletedEvent
 */
class EndpointDeleted implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    /**
     * The UUID of the deleted endpoint.
     */
    public string $endpointUuid;

    /**
     * Create a new event instance.
     *
     * @param string $endpointUuid The UUID of the deleted endpoint
     */
    public function __construct(string $endpointUuid)
    {
        $this->endpointUuid = $endpointUuid;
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
        return 'endpoint_deleted';
    }

    /**
     * Get the data to broadcast.
     *
     * @return array<string, mixed>
     */
    public function broadcastWith(): array
    {
        return [
            'type' => 'endpoint_deleted',
            'endpointUuid' => $this->endpointUuid,
        ];
    }
}
