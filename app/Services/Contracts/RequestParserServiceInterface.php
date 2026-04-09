<?php

declare(strict_types=1);

namespace App\Services\Contracts;

use App\DTOs\CapturedRequestDTO;
use Illuminate\Http\Request;

/**
 * Interface for parsing HTTP requests into structured data.
 * 
 * @validates Requirements 2.1, 2.2, 2.3, 2.4, 2.6
 */
interface RequestParserServiceInterface
{
    public function parse(Request $request, string $endpointUuid): CapturedRequestDTO;
    public function parseHeaders(Request $request): array;
    public function parseQueryStrings(Request $request): array;
    public function parseFormData(Request $request): array;
    public function parseFiles(Request $request): array;
    public function parseBody(Request $request): array;
}
