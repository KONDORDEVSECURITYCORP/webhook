<?php

namespace App\Providers;

use App\Repositories\Contracts\EndpointRepositoryInterface;
use App\Repositories\Contracts\RequestRepositoryInterface;
use App\Repositories\EndpointRepository;
use App\Repositories\RequestRepository;
use App\Services\Contracts\RequestParserServiceInterface;
use App\Services\RequestParserService;
use Illuminate\Support\ServiceProvider;

/**
 * Application Service Provider
 *
 * This is the main service provider for the Webhook Tester application.
 * It is responsible for bootstrapping any application services.
 */
class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(RequestRepositoryInterface::class, RequestRepository::class);
        $this->app->bind(EndpointRepositoryInterface::class, EndpointRepository::class);
        $this->app->bind(RequestParserServiceInterface::class, RequestParserService::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
