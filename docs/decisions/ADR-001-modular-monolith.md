
# ADR-001: Use a Modular Monolith Architecture

- Status: Accepted
- Date: 2026-12-21

## Context

GateForge is an API gateway and traffic management platform.
It needs separate responsibilities for authentication, API
clients, API keys, routing, rate limiting, caching and analytics.

The project is initially developed and maintained by a small
development team. Introducing distributed services too early
would increase operational complexity.

## Decision

Use a modular monolith built with NestJS.

The application will run as one deployable backend while
organizing business capabilities into independent NestJS
modules.

Each module owns its business logic and exposes only the
services or interfaces required by other modules.

## Alternatives Considered

1. Microservices
2. A single unstructured application
3. Modular monolith

## Consequences

Positive:
- Easier development and deployment.
- Clear separation of responsibilities.
- Easier local testing and debugging.
- Modules can potentially be extracted into services later.

Negative:
- Module dependencies must be carefully managed.
- A poorly designed module can still create tight coupling.
- The application is deployed as one unit initially.
