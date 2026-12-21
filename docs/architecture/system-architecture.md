
# GateForge — System Architecture

## 1. Architecture Overview

GateForge is a backend API gateway and traffic management
platform.

It provides a centralized entry point for API clients and
handles authentication, request routing, rate limiting,
request logging and response caching.

The initial system follows a modular monolith architecture
using NestJS.

## 2. Architecture Style

Architecture: Modular Monolith

Backend framework: NestJS
Language: TypeScript
Database: PostgreSQL
ORM: Prisma
Runtime state: Redis
Deployment: Docker

The application is deployed as one backend service.
Business capabilities are separated into NestJS modules.

## 3. High-Level Components

- API Clients
- Administrator Authentication
- API Key Management
- Upstream Service Registry
- Route Management
- Gateway Request Processing
- Rate Limiting
- Response Caching
- Request Analytics

## 4. Module Boundaries

See [Module Boundaries.md](./module-boundaries.md)

## 5. Gateway Request Lifecycle

See [Gateway Request Lifecycle](gateway-request-lifecycle.png)

## 6. Database Responsibilities

PostgreSQL is the primary persistent database.

It stores administrator accounts, clients, API key
verifiers, upstream configurations, routes, rate-limit
policies and request records.

Prisma manages database access and migrations.

## 7. Redis Responsibilities

Redis stores temporary runtime state.

Its initial responsibilities are rate-limit counters,
sliding-window data and eligible cached responses.

Redis is not the source of truth for persistent
application records.

## 8. Infrastructure

- NestJS runs the backend application.
- PostgreSQL stores persistent records.
- Redis handles runtime state.
- Docker Compose runs local infrastructure.
- Jest is used for automated testing.
- Swagger documents the HTTP API.

## 9. Security Considerations

- API keys are never stored in plaintext.
- Administrative endpoints require authentication.
- Gateway routes use administrator-configured upstreams.
- SSRF protections are applied before forwarding.
- Request body sizes and upstream timeouts are limited.
- Sensitive headers and credentials are not logged.
- Rate limiting is enforced using shared Redis state.

## 10. Architectural Constraints

- Start with a modular monolith.
- Avoid unnecessary microservices.
- Keep module dependencies explicit.
- Use PostgreSQL for persistent application data.
- Use Redis for temporary runtime state.
- Do not expose unrestricted proxy functionality.
- Prioritize security, testability and maintainability.

## 11. Architecture Decisions

- ADR-001: Modular Monolith
- ADR-002: PostgreSQL
- ADR-003: Redis
