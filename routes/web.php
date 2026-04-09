<?php

use App\Http\Controllers\WebhookController;
use Illuminate\Support\Facades\Route;

// Webhook capture route - accepts any HTTP method
Route::any('/hook/{uuid}/{path?}', [WebhookController::class, 'capture'])
    ->where('path', '.*');

// SPA entry point - catch all routes except api, hook, and broadcasting
Route::get('/{any?}', function () {
    return view('app');
})->where('any', '^(?!api|hook|broadcasting).*$');
