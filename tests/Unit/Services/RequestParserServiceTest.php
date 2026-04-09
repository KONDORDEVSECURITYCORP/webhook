<?php

declare(strict_types=1);

namespace Tests\Unit\Services;

use App\DTOs\CapturedRequestDTO;
use App\Enums\HttpMethod;
use App\Services\RequestParserService;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use PHPUnit\Framework\TestCase;
use Symfony\Component\HttpFoundation\HeaderBag;

/**
 * Unit tests for RequestParserService.
 * 
 * @validates Requirements 2.1, 2.2, 2.3, 2.4, 2.6
 */
class RequestParserServiceTest extends TestCase
{
    private RequestParserService $service;

    protected function setUp(): void
    {
        parent::setUp();
        $this->service = new RequestParserService();
    }

    /**
     * Test that parse() returns a CapturedRequestDTO with all fields populated.
     */
    public function test_parse_returns_captured_request_dto(): void
    {
        $request = $this->createMockRequest(
            method: 'POST',
            uri: '/api/test?foo=bar',
            headers: ['Content-Type' => 'application/json', 'X-Custom-Header' => 'test-value'],
            content: '{"name": "test"}'
        );

        $result = $this->service->parse($request, 'test-endpoint-uuid');

        $this->assertInstanceOf(CapturedRequestDTO::class, $result);
        $this->assertEquals('test-endpoint-uuid', $result->endpointUuid);
        $this->assertEquals(HttpMethod::POST, $result->method);
        $this->assertNotEmpty($result->id);
        $this->assertNotEmpty($result->timestamp);
    }

    /**
     * Test that parseHeaders() extracts all headers correctly.
     */
    public function test_parse_headers_extracts_all_headers(): void
    {
        $request = $this->createMockRequest(
            headers: [
                'Content-Type' => 'application/json',
                'Accept' => 'application/json',
                'X-Custom-Header' => 'custom-value',
            ]
        );

        $headers = $this->service->parseHeaders($request);

        $this->assertIsArray($headers);
        $this->assertGreaterThanOrEqual(3, count($headers));
        
        $headerNames = array_column($headers, 'name');
        $this->assertContains('Content-Type', $headerNames);
        $this->assertContains('Accept', $headerNames);
        $this->assertContains('X-Custom-Header', $headerNames);
    }

    /**
     * Test that parseHeaders() formats header names correctly.
     */
    public function test_parse_headers_formats_header_names(): void
    {
        $request = $this->createMockRequest(
            headers: ['content-type' => 'text/plain']
        );

        $headers = $this->service->parseHeaders($request);
        
        $contentTypeHeader = array_filter($headers, fn($h) => $h['name'] === 'Content-Type');
        $this->assertNotEmpty($contentTypeHeader);
    }

    /**
     * Test that parseQueryStrings() extracts query parameters.
     */
    public function test_parse_query_strings_extracts_params(): void
    {
        $request = $this->createMockRequest(
            uri: '/test?name=john&age=30&active=true'
        );

        $queryParams = $this->service->parseQueryStrings($request);

        $this->assertIsArray($queryParams);
        $this->assertCount(3, $queryParams);
        
        $paramNames = array_column($queryParams, 'name');
        $this->assertContains('name', $paramNames);
        $this->assertContains('age', $paramNames);
        $this->assertContains('active', $paramNames);
    }

    /**
     * Test that parseQueryStrings() returns empty array when no query params.
     */
    public function test_parse_query_strings_returns_empty_when_no_params(): void
    {
        $request = $this->createMockRequest(uri: '/test');

        $queryParams = $this->service->parseQueryStrings($request);

        $this->assertIsArray($queryParams);
        $this->assertEmpty($queryParams);
    }

    /**
     * Test that parseFormData() parses form-urlencoded data.
     */
    public function test_parse_form_data_parses_urlencoded(): void
    {
        $request = $this->createMockRequest(
            method: 'POST',
            headers: ['Content-Type' => 'application/x-www-form-urlencoded'],
            post: ['username' => 'john', 'password' => 'secret']
        );

        $formData = $this->service->parseFormData($request);

        $this->assertIsArray($formData);
        $this->assertCount(2, $formData);
        
        $fieldNames = array_column($formData, 'name');
        $this->assertContains('username', $fieldNames);
        $this->assertContains('password', $fieldNames);
    }

    /**
     * Test that parseFormData() returns empty for non-form content types.
     */
    public function test_parse_form_data_returns_empty_for_json(): void
    {
        $request = $this->createMockRequest(
            method: 'POST',
            headers: ['Content-Type' => 'application/json'],
            content: '{"name": "test"}'
        );

        $formData = $this->service->parseFormData($request);

        $this->assertIsArray($formData);
        $this->assertEmpty($formData);
    }

    /**
     * Test that parseBody() detects and parses JSON correctly.
     */
    public function test_parse_body_parses_json(): void
    {
        $jsonContent = '{"name": "test", "value": 123}';
        $request = $this->createMockRequest(
            headers: ['Content-Type' => 'application/json'],
            content: $jsonContent
        );

        $body = $this->service->parseBody($request);

        $this->assertEquals('json', $body['type']);
        $this->assertTrue($body['isValid']);
        $this->assertEquals(['name' => 'test', 'value' => 123], $body['content']);
        $this->assertEquals($jsonContent, $body['raw']);
    }

    /**
     * Test that parseBody() handles invalid JSON gracefully.
     */
    public function test_parse_body_handles_invalid_json(): void
    {
        $invalidJson = '{"name": "test", invalid}';
        $request = $this->createMockRequest(
            headers: ['Content-Type' => 'application/json'],
            content: $invalidJson
        );

        $body = $this->service->parseBody($request);

        $this->assertEquals('json', $body['type']);
        $this->assertFalse($body['isValid']);
        $this->assertEquals($invalidJson, $body['raw']);
    }

    /**
     * Test that parseBody() detects XML content.
     */
    public function test_parse_body_detects_xml(): void
    {
        $xmlContent = '<?xml version="1.0"?><root><item>test</item></root>';
        $request = $this->createMockRequest(
            headers: ['Content-Type' => 'application/xml'],
            content: $xmlContent
        );

        $body = $this->service->parseBody($request);

        $this->assertEquals('xml', $body['type']);
        $this->assertTrue($body['isValid']);
        $this->assertEquals($xmlContent, $body['raw']);
    }

    /**
     * Test that parseBody() detects HTML content.
     */
    public function test_parse_body_detects_html(): void
    {
        $htmlContent = '<html><body><h1>Test</h1></body></html>';
        $request = $this->createMockRequest(
            headers: ['Content-Type' => 'text/html'],
            content: $htmlContent
        );

        $body = $this->service->parseBody($request);

        $this->assertEquals('html', $body['type']);
        $this->assertTrue($body['isValid']);
    }

    /**
     * Test that parseBody() detects plain text content.
     */
    public function test_parse_body_detects_text(): void
    {
        $textContent = 'This is plain text content';
        $request = $this->createMockRequest(
            headers: ['Content-Type' => 'text/plain'],
            content: $textContent
        );

        $body = $this->service->parseBody($request);

        $this->assertEquals('text', $body['type']);
        $this->assertTrue($body['isValid']);
        $this->assertEquals($textContent, $body['content']);
    }

    /**
     * Test that parseBody() returns empty type for empty body.
     */
    public function test_parse_body_handles_empty_body(): void
    {
        $request = $this->createMockRequest(content: '');

        $body = $this->service->parseBody($request);

        $this->assertEquals('empty', $body['type']);
        $this->assertTrue($body['isValid']);
        $this->assertNull($body['content']);
    }

    /**
     * Test that parseBody() auto-detects JSON without content type.
     */
    public function test_parse_body_auto_detects_json(): void
    {
        $jsonContent = '{"auto": "detected"}';
        $request = $this->createMockRequest(content: $jsonContent);

        $body = $this->service->parseBody($request);

        $this->assertEquals('json', $body['type']);
        $this->assertTrue($body['isValid']);
    }

    /**
     * Test that client IP is extracted from X-Forwarded-For header.
     */
    public function test_extracts_client_ip_from_x_forwarded_for(): void
    {
        $request = $this->createMockRequest(
            headers: ['X-Forwarded-For' => '203.0.113.195, 70.41.3.18, 150.172.238.178'],
            clientIp: '127.0.0.1'
        );

        $result = $this->service->parse($request, 'test-uuid');

        $this->assertEquals('203.0.113.195', $result->clientIp);
    }

    /**
     * Test that client IP is extracted from X-Real-IP header.
     */
    public function test_extracts_client_ip_from_x_real_ip(): void
    {
        $request = $this->createMockRequest(
            headers: ['X-Real-IP' => '192.168.1.100'],
            clientIp: '127.0.0.1'
        );

        $result = $this->service->parse($request, 'test-uuid');

        $this->assertEquals('192.168.1.100', $result->clientIp);
    }

    /**
     * Test that client IP falls back to direct IP when no proxy headers.
     */
    public function test_extracts_direct_client_ip(): void
    {
        $request = $this->createMockRequest(clientIp: '10.0.0.50');

        $result = $this->service->parse($request, 'test-uuid');

        $this->assertEquals('10.0.0.50', $result->clientIp);
    }

    /**
     * Test that all HTTP methods are supported.
     */
    public function test_supports_all_http_methods(): void
    {
        $methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];

        foreach ($methods as $method) {
            $request = $this->createMockRequest(method: $method);
            $result = $this->service->parse($request, 'test-uuid');
            
            $this->assertEquals(HttpMethod::from($method), $result->method);
        }
    }

    /**
     * Test that content length is calculated correctly.
     */
    public function test_calculates_content_length(): void
    {
        $content = 'Test content with specific length';
        $request = $this->createMockRequest(content: $content);

        $result = $this->service->parse($request, 'test-uuid');

        $this->assertEquals(strlen($content), $result->contentLength);
    }

    /**
     * Test that content type is extracted correctly.
     */
    public function test_extracts_content_type(): void
    {
        $request = $this->createMockRequest(
            headers: ['Content-Type' => 'application/json; charset=utf-8']
        );

        $result = $this->service->parse($request, 'test-uuid');

        $this->assertEquals('application/json; charset=utf-8', $result->contentType);
    }

    /**
     * Helper method to create a mock Request object.
     */
    private function createMockRequest(
        string $method = 'GET',
        string $uri = '/test',
        array $headers = [],
        string $content = '',
        array $post = [],
        array $files = [],
        string $clientIp = '127.0.0.1'
    ): Request {
        // Parse URI to extract query string
        $parsedUrl = parse_url($uri);
        $path = $parsedUrl['path'] ?? '/';
        $queryString = $parsedUrl['query'] ?? '';
        parse_str($queryString, $query);

        // Create the request
        $request = Request::create(
            uri: $uri,
            method: $method,
            parameters: $method === 'GET' ? $query : $post,
            cookies: [],
            files: $files,
            server: array_merge(
                ['REMOTE_ADDR' => $clientIp],
                $this->headersToServer($headers)
            ),
            content: $content
        );

        // Set query parameters for non-GET requests
        if ($method !== 'GET' && !empty($query)) {
            $request->query->replace($query);
        }

        // Set POST data
        if (!empty($post)) {
            $request->request->replace($post);
        }

        return $request;
    }

    /**
     * Convert headers array to server format.
     */
    private function headersToServer(array $headers): array
    {
        $server = [];
        foreach ($headers as $name => $value) {
            $key = 'HTTP_' . strtoupper(str_replace('-', '_', $name));
            if ($name === 'Content-Type') {
                $key = 'CONTENT_TYPE';
            } elseif ($name === 'Content-Length') {
                $key = 'CONTENT_LENGTH';
            }
            $server[$key] = $value;
        }
        return $server;
    }

    /**
     * Test that parseFiles() extracts file metadata correctly.
     */
    public function test_parse_files_extracts_metadata(): void
    {
        // Create a mock uploaded file
        $tempFile = tempnam(sys_get_temp_dir(), 'test');
        file_put_contents($tempFile, 'test file content');
        
        $uploadedFile = new UploadedFile(
            path: $tempFile,
            originalName: 'document.pdf',
            mimeType: 'application/pdf',
            error: UPLOAD_ERR_OK,
            test: true
        );

        $request = Request::create(
            uri: '/upload',
            method: 'POST',
            files: ['document' => $uploadedFile],
            server: ['CONTENT_TYPE' => 'multipart/form-data']
        );

        $files = $this->service->parseFiles($request);

        $this->assertIsArray($files);
        $this->assertCount(1, $files);
        $this->assertEquals('document', $files[0]['name']);
        $this->assertEquals('document.pdf', $files[0]['originalName']);
        $this->assertEquals('application/pdf', $files[0]['mimeType']);
        $this->assertEquals('pdf', $files[0]['extension']);
        $this->assertGreaterThan(0, $files[0]['size']);

        // Cleanup
        @unlink($tempFile);
    }

    /**
     * Test that parseFiles() handles multiple files.
     */
    public function test_parse_files_handles_multiple_files(): void
    {
        $tempFile1 = tempnam(sys_get_temp_dir(), 'test1');
        $tempFile2 = tempnam(sys_get_temp_dir(), 'test2');
        file_put_contents($tempFile1, 'content 1');
        file_put_contents($tempFile2, 'content 2');

        $file1 = new UploadedFile($tempFile1, 'file1.txt', 'text/plain', UPLOAD_ERR_OK, true);
        $file2 = new UploadedFile($tempFile2, 'file2.txt', 'text/plain', UPLOAD_ERR_OK, true);

        $request = Request::create(
            uri: '/upload',
            method: 'POST',
            files: ['files' => [$file1, $file2]],
            server: ['CONTENT_TYPE' => 'multipart/form-data']
        );

        $files = $this->service->parseFiles($request);

        $this->assertCount(2, $files);

        // Cleanup
        @unlink($tempFile1);
        @unlink($tempFile2);
    }

    /**
     * Test that parseFiles() returns empty array when no files.
     */
    public function test_parse_files_returns_empty_when_no_files(): void
    {
        $request = $this->createMockRequest();

        $files = $this->service->parseFiles($request);

        $this->assertIsArray($files);
        $this->assertEmpty($files);
    }

    /**
     * Test that URL is captured correctly.
     */
    public function test_captures_full_url(): void
    {
        $request = $this->createMockRequest(
            uri: '/api/webhooks/test?param1=value1&param2=value2'
        );

        $result = $this->service->parse($request, 'test-uuid');

        $this->assertStringContainsString('/api/webhooks/test', $result->url);
        $this->assertStringContainsString('param1=value1', $result->url);
    }

    /**
     * Test that path is captured correctly without query string.
     */
    public function test_captures_path_without_query(): void
    {
        $request = $this->createMockRequest(
            uri: '/api/webhooks/test?param=value'
        );

        $result = $this->service->parse($request, 'test-uuid');

        $this->assertEquals('api/webhooks/test', $result->path);
    }

    /**
     * Test that raw body is preserved.
     */
    public function test_preserves_raw_body(): void
    {
        $rawContent = '{"key": "value", "nested": {"a": 1}}';
        $request = $this->createMockRequest(
            headers: ['Content-Type' => 'application/json'],
            content: $rawContent
        );

        $result = $this->service->parse($request, 'test-uuid');

        $this->assertEquals($rawContent, $result->rawBody);
    }

    /**
     * Test that timestamp is in ISO 8601 format.
     */
    public function test_timestamp_is_iso8601(): void
    {
        $request = $this->createMockRequest();

        $result = $this->service->parse($request, 'test-uuid');

        // ISO 8601 format validation
        $this->assertMatchesRegularExpression(
            '/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/',
            $result->timestamp
        );
    }

    /**
     * Test that binary content is detected and base64 encoded.
     */
    public function test_parse_body_handles_binary_content(): void
    {
        // Create binary content with non-printable characters
        $binaryContent = "\x00\x01\x02\x03\x04\x05";
        $request = $this->createMockRequest(
            headers: ['Content-Type' => 'application/octet-stream'],
            content: $binaryContent
        );

        $body = $this->service->parseBody($request);

        $this->assertEquals('binary', $body['type']);
        $this->assertTrue($body['isValid']);
        $this->assertEquals(base64_encode($binaryContent), $body['content']);
    }

    /**
     * Test that invalid X-Forwarded-For IP falls back to direct IP.
     */
    public function test_invalid_forwarded_ip_falls_back(): void
    {
        $request = $this->createMockRequest(
            headers: ['X-Forwarded-For' => 'invalid-ip-address'],
            clientIp: '192.168.1.1'
        );

        $result = $this->service->parse($request, 'test-uuid');

        $this->assertEquals('192.168.1.1', $result->clientIp);
    }

    /**
     * Test that query params with array values are stringified.
     */
    public function test_query_params_array_values_stringified(): void
    {
        $request = Request::create(
            uri: '/test',
            method: 'GET',
            parameters: ['tags' => ['php', 'laravel', 'testing']]
        );

        $queryParams = $this->service->parseQueryStrings($request);

        $tagsParam = array_filter($queryParams, fn($p) => $p['name'] === 'tags');
        $this->assertNotEmpty($tagsParam);
        
        $tagsValue = array_values($tagsParam)[0]['value'];
        $this->assertJson($tagsValue);
    }
}
