<?php

declare(strict_types=1);

namespace App\Enums;

/**
 * HTTP methods supported by the webhook tester.
 * 
 * @validates Requirements 2.5
 */
enum HttpMethod: string
{
    case GET = 'GET';
    case POST = 'POST';
    case PUT = 'PUT';
    case PATCH = 'PATCH';
    case DELETE = 'DELETE';
    case HEAD = 'HEAD';
    case OPTIONS = 'OPTIONS';

    /**
     * Get all supported HTTP methods as an array of strings.
     *
     * @return array<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    /**
     * Check if a string is a valid HTTP method.
     */
    public static function isValid(string $method): bool
    {
        return in_array(strtoupper($method), self::values(), true);
    }

    /**
     * Create from string, case-insensitive.
     */
    public static function fromString(string $method): self
    {
        return self::from(strtoupper($method));
    }

    /**
     * Try to create from string, returns null if invalid.
     */
    public static function tryFromString(string $method): ?self
    {
        return self::tryFrom(strtoupper($method));
    }
}
