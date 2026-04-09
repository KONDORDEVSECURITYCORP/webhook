<?php

namespace App\Providers;

use Illuminate\Support\Facades\Broadcast;
use Illuminate\Support\ServiceProvider;

/**
 * Broadcast Service Provider
 *
 * This service provider is responsible for registering the broadcast
 * authorization routes and loading the channel definitions for the
 * Webhook Tester application.
 *
 * @see https://laravel.com/docs/11.x/broadcasting
 */
class BroadcastServiceProvider extends ServiceProvider
{
    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Register the broadcast authentication routes
        // This creates the /broadcasting/auth endpoint for private channel authentication
        Broadcast::routes();

        // Load the channel authorization callbacks
        require base_path('routes/channels.php');
    }
}
