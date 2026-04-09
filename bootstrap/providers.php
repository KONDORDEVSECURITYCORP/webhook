<?php

/**
 * Application Service Providers
 *
 * This file returns an array of service providers that should be loaded
 * for the application. Laravel 11 uses this file instead of the traditional
 * config/app.php providers array.
 *
 * @see https://laravel.com/docs/11.x/providers
 */

return [
    App\Providers\AppServiceProvider::class,
    App\Providers\BroadcastServiceProvider::class,
];
