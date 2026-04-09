<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

/**
 * Connection Status Event
 *
 * This event is broadcast to notify clients about server-side connection status
 * changes. It uses a public channel since it doesn't contain sensitive information.
 *
 * @see Design Document: WebSocket Events - ConnectionStatusEvent
 */
class ConnectionStatus implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    /**
     * The connection status.
     *
     * @var string 'connected' | 'disconnected' | 'reconnecting'
     */
    public string $status;

    /**
     * Create a new event instance.
     *
     * @param string $status The connection status
     */
    public function __construct(string $status)
    {
        $this->status = $status;
    }

    /**
     * Get the channels the event should broadcast on.
     *
     * @return array<int, \Illuminate\Broadcasting\Channel>
     */
    public function broadcastOn(): array
    {
        return [
            new Channel('connection-status'),
        ];
    }

    /**
     * The event's broadcast name.
     *
     * @return string
     */
    public function broadcastAs(): string
    {
        return 'connection_status';
    }

    /**
     * Get the data to broadcast.
     *
     * @return array<string, mixed>
     */
    public function broadcastWith(): array
    {
        return [
            'type' => 'connection_status',
            'status' => $this->status,
        ];
    }
}
