
# GateForge User Stories

## US-01: Register an API Client

As an administrator,
I want to register an API client,
so that the client can access configured APIs.

Acceptance Criteria:
- Client name is required.
- Duplicate client registration is handled.
- Client information is stored in PostgreSQL.
- Invalid requests receive appropriate errors.

## US-02: Generate an API Key

As an administrator,
I want to generate an API key for a client,
so that the client can authenticate with GateForge.

Acceptance Criteria:
- Key generation uses cryptographically secure randomness.
- The raw key is displayed only once.
- A secure verifier is stored.
- Keys can be revoked.

## US-03: Forward an API Request

As an API consumer,
I want to access an upstream service through GateForge,
so that I have a centralized API entry point.

Acceptance Criteria:
- Client authentication is required.
- The configured route is matched.
- Only approved upstream destinations are allowed.
- Upstream failures are handled safely.

## US-04: Enforce Rate Limits

As an administrator,
I want to configure request limits for clients,
so that excessive traffic is controlled.

Acceptance Criteria:
- Limits are configurable.
- Request state is shared through Redis.
- Excess requests receive HTTP 429.
- Concurrent requests do not bypass limits.

## US-05: Inspect API Usage

As an administrator,
I want to inspect API request statistics,
so that I can understand usage and performance.

Acceptance Criteria:
- Request status is recorded.
- Latency is recorded.
- Client and route can be identified.
- Statistics can be filtered.
