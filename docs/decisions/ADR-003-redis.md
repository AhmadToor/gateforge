
# ADR-003: Use Redis for Runtime State

- Status: Accepted
- Date: 2026-12-21

## Context

GateForge needs fast shared state for rate limiting
and temporary response caching.

Using only the primary database for frequently updated
rate-limit counters could create unnecessary database load.

## Decision

Use Redis for runtime data such as rate-limit counters,
sliding-window state and temporary cached responses.

PostgreSQL remains the source of truth for persistent
application data.

## Alternatives Considered

1. PostgreSQL for all state
2. In-memory application storage
3. Redis for runtime state with PostgreSQL for persistence

## Consequences

Positive:
- Fast counter and cache operations.
- Shared state across application instances.
- Automatic expiration of temporary data.

Negative:
- Adds another infrastructure dependency.
- Redis outages require deliberate failure handling.
- Cache invalidation and consistency must be managed.
