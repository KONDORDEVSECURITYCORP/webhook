<div align="center">

# 🪝 Webhook Tester

**EN** · [ES](#español)

[![PHP](https://img.shields.io/badge/PHP-8.2+-777BB4?style=flat-square&logo=php&logoColor=white)](https://php.net)
[![Laravel](https://img.shields.io/badge/Laravel-11-FF2D20?style=flat-square&logo=laravel&logoColor=white)](https://laravel.com)
[![Vue.js](https://img.shields.io/badge/Vue.js-3-4FC08D?style=flat-square&logo=vuedotjs&logoColor=white)](https://vuejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?style=flat-square&logo=redis&logoColor=white)](https://redis.io)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)](https://docker.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

A modern, real-time webhook testing and debugging tool. Generate unique endpoints, capture HTTP requests, and inspect every detail — headers, body, query params, files — all in real-time via WebSockets.

</div>

---

## English

### What is Webhook Tester?

Webhook Tester is a self-hosted tool that generates unique URLs to receive and inspect any HTTP request in real-time. It is useful for:

- Debugging integrations with services that send webhooks (Stripe, GitHub, Shopify, etc.)
- Testing your own webhook senders
- Inspecting payloads without modifying your backend
- Learning what a webhook actually sends

### Features

- **Unique endpoint generation** — create as many webhook URLs as you need
- **Any HTTP method** — captures GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS
- **Complete request inspection** — headers, body, query params, form data, uploaded files, client IP
- **Real-time updates** — new requests appear instantly via WebSocket (Laravel Reverb)
- **Auto content-type detection** — JSON, XML, HTML, plain text auto-formatted
- **JSON viewer** — expandable, syntax-highlighted JSON display
- **Filter & search** — search through captured requests
- **Copy endpoint URL** — one-click copy to clipboard
- **Dark mode** — automatic dark/light theme
- **Zero SQL database** — everything stored in Redis with 24-hour TTL
- **100 requests per endpoint** — oldest auto-removed when limit is reached
- **Docker-ready** — single `docker-compose up` command to get started

---

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend framework | Laravel 11 (PHP 8.2+) |
| WebSocket server | Laravel Reverb |
| Storage | Redis 7 (no SQL DB) |
| Frontend framework | Vue.js 3 (Composition API) |
| Frontend language | TypeScript 5.4 |
| Build tool | Vite 5 |
| CSS framework | Tailwind CSS 3.4 |
| Web server | Nginx (Alpine) |
| Containerization | Docker + Docker Compose |
| Testing | PHPUnit · Vitest |

---

### Requirements

- [Docker](https://docs.docker.com/get-docker/) & [Docker Compose](https://docs.docker.com/compose/)
- Git

No need to install PHP, Node.js, or Redis locally — Docker handles everything.

---

### Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/KONDORDEVSECURITYCORP/webhook-tester.git
cd webhook-tester

# 2. Copy environment file
cp .env.example .env

# 3. Start all containers (app, nginx, redis, reverb)
docker-compose up -d

# 4. Install PHP dependencies
docker-compose exec app composer install

# 5. Generate Laravel app key
docker-compose exec app php artisan key:generate

# 6. Run migrations
docker-compose exec app php artisan migrate
```

Open your browser at **http://localhost:8888**

> The port can be changed in `.env` with the `NGINX_PORT` variable (default: `8888`).

---

### Docker Services

| Service | Container | Port | Description |
|---------|-----------|------|-------------|
| `app` | `webhook-tester-app` | 9000 (internal) | PHP 8.2-FPM — Laravel application |
| `nginx` | `webhook-tester-nginx` | 8888 | Web server — serves app & static assets |
| `redis` | `webhook-tester-redis` | 6379 | Storage — endpoints & requests (TTL 24h) |
| `reverb` | `webhook-tester-reverb` | 6001 | WebSocket server — real-time push |

---

### Environment Variables

Key variables in `.env`:

```env
APP_NAME=Webhook Tester
APP_URL=http://localhost:8888

# Port exposed by Nginx
NGINX_PORT=8888

# Redis
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_DB=0

# WebSocket (Laravel Reverb)
REVERB_HOST=reverb
REVERB_PORT=8080
REVERB_SCHEME=http

BROADCAST_CONNECTION=reverb
CACHE_STORE=redis
SESSION_DRIVER=redis
```

---

### Usage

1. **Open the app** → http://localhost:8888
2. **Create an endpoint** — click "Create Endpoint". A unique URL is generated, e.g.:
   ```
   http://localhost:8888/hook/550e8400-e29b-41d4-a716-446655440000
   ```
3. **Send a request** to that URL from any HTTP client, webhook provider, or curl:
   ```bash
   curl -X POST http://localhost:8888/hook/<uuid> \
     -H "Content-Type: application/json" \
     -d '{"event": "order.created", "amount": 99.99}'
   ```
4. **Inspect in real-time** — the request appears instantly in the UI with full details

---

### API Reference

#### Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/endpoints` | Create a new webhook endpoint |
| `GET` | `/api/endpoints` | List all active endpoints |
| `GET` | `/api/endpoints/{uuid}` | Get a single endpoint |
| `DELETE` | `/api/endpoints/{uuid}` | Delete an endpoint and all its requests |

#### Captured Requests

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/endpoints/{uuid}/requests` | List captured requests (newest first) |
| `GET` | `/api/endpoints/{uuid}/requests/{id}` | Get a single captured request |

#### Webhook Capture

| Method | Path | Description |
|--------|------|-------------|
| `ANY` | `/hook/{uuid}` | Capture any HTTP request to this endpoint |
| `ANY` | `/hook/{uuid}/{path}` | Supports sub-paths |

#### Example: Create Endpoint

```bash
curl -X POST http://localhost:8888/api/endpoints \
  -H "Accept: application/json"
```

```json
{
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "url": "http://localhost:8888/hook/550e8400-e29b-41d4-a716-446655440000",
  "createdAt": "2025-01-15T10:30:00Z",
  "requestCount": 0,
  "lastRequestAt": null,
  "isActive": true
}
```

#### Example: Captured Request Structure

```json
{
  "id": "req_1705318200000",
  "endpointUuid": "550e8400-e29b-41d4-a716-446655440000",
  "method": "POST",
  "url": "/hook/550e8400-e29b-41d4-a716-446655440000",
  "headers": {
    "content-type": "application/json",
    "user-agent": "Stripe/1.0"
  },
  "body": "{\"event\":\"payment.succeeded\",\"amount\":99.99}",
  "queryParams": {},
  "formData": {},
  "files": [],
  "ip": "192.168.1.1",
  "capturedAt": "2025-01-15T10:31:00Z"
}
```

---

### Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser (Vue 3 SPA)                   │
│  ┌──────────────┐  ┌──────────────┐  ┌────────────────────┐  │
│  │ EndpointList │  │ RequestList  │  │  RequestDetail     │  │
│  └──────────────┘  └──────────────┘  └────────────────────┘  │
│           │                │                    │              │
│           └────────────────┴────────────────────┘              │
│                            │ HTTP + WebSocket                   │
└────────────────────────────┼────────────────────────────────────┘
                             │
                    ┌────────▼────────┐
                    │   Nginx :8888   │
                    └────────┬────────┘
                             │
              ┌──────────────┼──────────────┐
              │              │              │
     ┌────────▼───────┐      │    ┌─────────▼────────┐
     │  Laravel App   │      │    │  Laravel Reverb  │
     │  (PHP-FPM)     │      │    │  (WebSocket :6001)│
     │                │      │    └─────────┬────────┘
     │  Controllers   │      │              │
     │  Services      │      │         Real-time
     │  Repositories  │      │         broadcasts
     └────────┬───────┘      │              │
              │              │    ┌─────────▼────────┐
              └──────────────┴────►    Redis :6379    │
                                  │  (TTL 24h store) │
                                  └──────────────────┘
```

**Request flow for webhook capture:**
1. External service sends request to `/hook/{uuid}`
2. `WebhookController` validates the UUID
3. `RequestParserService` extracts all request data
4. `RequestRepository` stores in Redis (sorted set, max 100/endpoint)
5. `EndpointRepository` increments counter
6. `NewRequestReceived` event broadcast via Reverb
7. Browser receives over WebSocket → UI updates instantly

---

### Development Commands

```bash
# View all container logs
docker-compose logs -f

# Access PHP container shell
docker-compose exec app bash

# Run Laravel tests
docker-compose exec app php artisan test

# Run frontend tests
npm run test

# Clear all caches
docker-compose exec app php artisan cache:clear
docker-compose exec app php artisan config:clear
docker-compose exec app php artisan route:clear

# Rebuild frontend assets
npm run build

# Frontend dev server (hot reload)
npm run dev

# Stop all containers
docker-compose down

# Stop and remove volumes (resets Redis data)
docker-compose down -v
```

---

### Project Structure

```
webhook-tester/
├── app/
│   ├── DTOs/                    # Data Transfer Objects
│   │   ├── CapturedRequestDTO.php
│   │   └── EndpointDTO.php
│   ├── Enums/
│   │   └── HttpMethod.php
│   ├── Events/                  # WebSocket broadcast events
│   │   ├── NewRequestReceived.php
│   │   ├── EndpointDeleted.php
│   │   └── ConnectionStatus.php
│   ├── Http/Controllers/
│   │   ├── WebhookController.php
│   │   └── Api/
│   │       ├── EndpointController.php
│   │       └── RequestController.php
│   ├── Repositories/            # Redis data access layer
│   │   ├── EndpointRepository.php
│   │   └── RequestRepository.php
│   └── Services/
│       └── RequestParserService.php
├── docker/
│   ├── nginx/default.conf
│   └── php/local.ini
├── resources/js/                # Vue 3 + TypeScript frontend
│   ├── components/              # 16 Vue components
│   ├── composables/             # useEndpoints, useRequests, useWebSocket
│   ├── api/                     # HTTP client functions
│   └── types/                   # TypeScript interfaces
├── routes/
│   ├── api.php
│   └── web.php
├── docker-compose.yml
├── Dockerfile
└── .env.example
```

---

### Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'feat: add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

---

### License

MIT License — see [LICENSE](LICENSE) for details.

---
---

<a name="español"></a>

## Español

<div align="center">

# 🪝 Webhook Tester

[EN](#english) · **ES**

Herramienta moderna para testear y depurar webhooks en tiempo real. Genera endpoints únicos, captura peticiones HTTP e inspecciona cada detalle — cabeceras, cuerpo, parámetros, archivos — todo en tiempo real vía WebSockets.

</div>

---

### ¿Qué es Webhook Tester?

Webhook Tester es una herramienta auto-hospedada que genera URLs únicas para recibir e inspeccionar cualquier petición HTTP en tiempo real. Es útil para:

- Depurar integraciones con servicios que envían webhooks (Stripe, GitHub, Shopify, etc.)
- Probar tus propios emisores de webhooks
- Inspeccionar payloads sin modificar tu backend
- Aprender exactamente qué envía un webhook

### Funcionalidades

- **Generación de endpoints únicos** — crea tantas URLs de webhook como necesites
- **Cualquier método HTTP** — captura GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS
- **Inspección completa de la petición** — cabeceras, cuerpo, query params, form data, archivos subidos, IP del cliente
- **Actualizaciones en tiempo real** — las nuevas peticiones aparecen al instante vía WebSocket (Laravel Reverb)
- **Detección automática del tipo de contenido** — JSON, XML, HTML, texto plano con formato automático
- **Visor de JSON** — display expandible con resaltado de sintaxis
- **Filtrar y buscar** — busca entre las peticiones capturadas
- **Copiar URL del endpoint** — copia al portapapeles con un clic
- **Modo oscuro** — tema oscuro/claro automático
- **Sin base de datos SQL** — todo almacenado en Redis con TTL de 24 horas
- **100 peticiones por endpoint** — las más antiguas se eliminan automáticamente al alcanzar el límite
- **Listo para Docker** — un solo comando `docker-compose up` para empezar

---

### Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Framework backend | Laravel 11 (PHP 8.2+) |
| Servidor WebSocket | Laravel Reverb |
| Almacenamiento | Redis 7 (sin BD SQL) |
| Framework frontend | Vue.js 3 (Composition API) |
| Lenguaje frontend | TypeScript 5.4 |
| Herramienta de build | Vite 5 |
| Framework CSS | Tailwind CSS 3.4 |
| Servidor web | Nginx (Alpine) |
| Contenedores | Docker + Docker Compose |
| Testing | PHPUnit · Vitest |

---

### Requisitos

- [Docker](https://docs.docker.com/get-docker/) y [Docker Compose](https://docs.docker.com/compose/)
- Git

No necesitas instalar PHP, Node.js ni Redis localmente — Docker se encarga de todo.

---

### Inicio Rápido

```bash
# 1. Clonar el repositorio
git clone https://github.com/KONDORDEVSECURITYCORP/webhook-tester.git
cd webhook-tester

# 2. Copiar el archivo de entorno
cp .env.example .env

# 3. Iniciar todos los contenedores (app, nginx, redis, reverb)
docker-compose up -d

# 4. Instalar dependencias PHP
docker-compose exec app composer install

# 5. Generar la clave de la aplicación Laravel
docker-compose exec app php artisan key:generate

# 6. Ejecutar migraciones
docker-compose exec app php artisan migrate
```

Abre tu navegador en **http://localhost:8888**

> El puerto se puede cambiar en `.env` con la variable `NGINX_PORT` (por defecto: `8888`).

---

### Servicios Docker

| Servicio | Contenedor | Puerto | Descripción |
|----------|-----------|--------|-------------|
| `app` | `webhook-tester-app` | 9000 (interno) | PHP 8.2-FPM — aplicación Laravel |
| `nginx` | `webhook-tester-nginx` | 8888 | Servidor web — sirve la app y assets |
| `redis` | `webhook-tester-redis` | 6379 | Almacenamiento — endpoints y peticiones (TTL 24h) |
| `reverb` | `webhook-tester-reverb` | 6001 | Servidor WebSocket — push en tiempo real |

---

### Variables de Entorno

Variables clave en `.env`:

```env
APP_NAME=Webhook Tester
APP_URL=http://localhost:8888

# Puerto expuesto por Nginx
NGINX_PORT=8888

# Redis
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_DB=0

# WebSocket (Laravel Reverb)
REVERB_HOST=reverb
REVERB_PORT=8080
REVERB_SCHEME=http

BROADCAST_CONNECTION=reverb
CACHE_STORE=redis
SESSION_DRIVER=redis
```

---

### Uso

1. **Abre la app** → http://localhost:8888
2. **Crea un endpoint** — haz clic en "Create Endpoint". Se genera una URL única, por ejemplo:
   ```
   http://localhost:8888/hook/550e8400-e29b-41d4-a716-446655440000
   ```
3. **Envía una petición** a esa URL desde cualquier cliente HTTP, proveedor de webhooks o curl:
   ```bash
   curl -X POST http://localhost:8888/hook/<uuid> \
     -H "Content-Type: application/json" \
     -d '{"evento": "pedido.creado", "monto": 99.99}'
   ```
4. **Inspecciona en tiempo real** — la petición aparece al instante en la interfaz con todos sus detalles

---

### Referencia de la API

#### Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/api/endpoints` | Crear un nuevo endpoint webhook |
| `GET` | `/api/endpoints` | Listar todos los endpoints activos |
| `GET` | `/api/endpoints/{uuid}` | Obtener un endpoint específico |
| `DELETE` | `/api/endpoints/{uuid}` | Eliminar un endpoint y todas sus peticiones |

#### Peticiones Capturadas

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/endpoints/{uuid}/requests` | Listar peticiones capturadas (más recientes primero) |
| `GET` | `/api/endpoints/{uuid}/requests/{id}` | Obtener una petición específica |

#### Captura de Webhooks

| Método | Ruta | Descripción |
|--------|------|-------------|
| `ANY` | `/hook/{uuid}` | Captura cualquier petición HTTP a este endpoint |
| `ANY` | `/hook/{uuid}/{path}` | Soporta sub-rutas |

---

### Arquitectura

```
┌─────────────────────────────────────────────────────────────┐
│                    Navegador (Vue 3 SPA)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌────────────────────┐  │
│  │ EndpointList │  │ RequestList  │  │  RequestDetail     │  │
│  └──────────────┘  └──────────────┘  └────────────────────┘  │
│           │                │                    │              │
│           └────────────────┴────────────────────┘              │
│                    HTTP REST + WebSocket                        │
└────────────────────────────┼────────────────────────────────────┘
                             │
                    ┌────────▼────────┐
                    │   Nginx :8888   │
                    └────────┬────────┘
                             │
              ┌──────────────┼──────────────┐
              │                             │
     ┌────────▼───────┐          ┌──────────▼────────┐
     │  Laravel App   │          │  Laravel Reverb   │
     │  (PHP-FPM)     │          │  (WebSocket :6001) │
     │                │          └──────────┬─────────┘
     │  Controladores │                     │
     │  Servicios     │                Tiempo real
     │  Repositorios  │                broadcasts
     └────────┬───────┘                     │
              │                  ┌───────────▼──────────┐
              └──────────────────►    Redis :6379        │
                                  │  (TTL 24h, máx 100) │
                                  └──────────────────────┘
```

**Flujo de captura de webhook:**
1. El servicio externo envía una petición a `/hook/{uuid}`
2. `WebhookController` valida el UUID
3. `RequestParserService` extrae todos los datos de la petición
4. `RequestRepository` almacena en Redis (sorted set, máx 100/endpoint)
5. `EndpointRepository` incrementa el contador
6. El evento `NewRequestReceived` se emite vía Reverb
7. El navegador lo recibe por WebSocket → la interfaz se actualiza al instante

---

### Comandos de Desarrollo

```bash
# Ver todos los logs de contenedores
docker-compose logs -f

# Acceder al shell del contenedor PHP
docker-compose exec app bash

# Ejecutar tests de Laravel
docker-compose exec app php artisan test

# Ejecutar tests del frontend
npm run test

# Limpiar todas las cachés
docker-compose exec app php artisan cache:clear
docker-compose exec app php artisan config:clear
docker-compose exec app php artisan route:clear

# Recompilar assets del frontend
npm run build

# Servidor de desarrollo con hot reload
npm run dev

# Detener todos los contenedores
docker-compose down

# Detener y eliminar volúmenes (reinicia datos de Redis)
docker-compose down -v
```

---

### Estructura del Proyecto

```
webhook-tester/
├── app/
│   ├── DTOs/                    # Data Transfer Objects
│   │   ├── CapturedRequestDTO.php
│   │   └── EndpointDTO.php
│   ├── Enums/
│   │   └── HttpMethod.php
│   ├── Events/                  # Eventos de broadcast WebSocket
│   │   ├── NewRequestReceived.php
│   │   ├── EndpointDeleted.php
│   │   └── ConnectionStatus.php
│   ├── Http/Controllers/
│   │   ├── WebhookController.php
│   │   └── Api/
│   │       ├── EndpointController.php
│   │       └── RequestController.php
│   ├── Repositories/            # Capa de acceso a datos (Redis)
│   │   ├── EndpointRepository.php
│   │   └── RequestRepository.php
│   └── Services/
│       └── RequestParserService.php
├── docker/
│   ├── nginx/default.conf
│   └── php/local.ini
├── resources/js/                # Frontend Vue 3 + TypeScript
│   ├── components/              # 16 componentes Vue
│   ├── composables/             # useEndpoints, useRequests, useWebSocket
│   ├── api/                     # Funciones cliente HTTP
│   └── types/                   # Interfaces TypeScript
├── routes/
│   ├── api.php
│   └── web.php
├── docker-compose.yml
├── Dockerfile
└── .env.example
```

---

### Contribuir

¡Las contribuciones son bienvenidas! Por favor:

1. Haz fork del repositorio
2. Crea una rama: `git checkout -b feature/mi-funcionalidad`
3. Haz commit: `git commit -m 'feat: agregar mi funcionalidad'`
4. Push a la rama: `git push origin feature/mi-funcionalidad`
5. Abre un Pull Request

---

### Licencia

Licencia MIT — consulta [LICENSE](LICENSE) para más detalles.

---

<div align="center">

Hecho con ❤️ por [KONDORDEVSECURITYCORP](https://github.com/KONDORDEVSECURITYCORP)

</div>
