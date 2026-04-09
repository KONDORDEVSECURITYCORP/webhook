<?php

use App\Http\Controllers\Api\EndpointController;
use App\Http\Controllers\Api\RequestController;
use Illuminate\Support\Facades\Route;

Route::prefix('endpoints')->group(function () {
    Route::post('/', [EndpointController::class, 'create']);
    Route::get('/', [EndpointController::class, 'index']);
    Route::get('/{uuid}', [EndpointController::class, 'show']);
    Route::delete('/{uuid}', [EndpointController::class, 'destroy']);
    
    // Request routes
    Route::get('/{uuid}/requests', [RequestController::class, 'index']);
    Route::get('/{uuid}/requests/{requestId}', [RequestController::class, 'show']);
});
