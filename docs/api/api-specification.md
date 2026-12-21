
# GateForge — REST API Specification

## 1. Overview

This document defines the REST API contract for GateForge.

GateForge provides a centralized API gateway that handles
authentication, request routing, rate limiting, upstream forwarding
and request analytics.

The API is divided into two main categories:

1. Administrative API
2. Gateway API

Administrative endpoints are used by platform administrators.

Gateway endpoints are used by external API clients.

---

## 2. API Conventions

| Convention | Standard |
|---|---|
| API Base Path | /api/v1 |
| Content Type | application/json |
| Response Format | JSON for administrative APIs |
| Administrator Authentication | Bearer JWT |
| Gateway Authentication | X-API-Key |
| Resource IDs | UUID |
| Date Format | ISO 8601 UTC |
| JSON Naming | camelCase |
| Default Page Size | 20 |
| Maximum Page Size | 100 |
| API Versioning | URL-based versioning |

### Authentication Headers

Administrator endpoints:

Authorization: Bearer <JWT_TOKEN>

Gateway endpoints:

X-API-Key: <API_KEY>

Administrator JWTs and customer API keys are separate credentials.

---

## 3. Standard Response Formats

### 3.1 Successful Response

Administrative endpoints use the following response structure:

{
  "success": true,
  "data": {
    "id": "resource-uuid"
  }
}

### 3.2 Error Response

GateForge-generated administrative API errors use:

{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed."
  },
  "timestamp": "2026-12-21T10:00:00.000Z",
  "path": "/api/v1/clients"
}

Gateway responses normally preserve the upstream response status,
body and appropriate headers rather than wrapping every response
in a GateForge response envelope.

---

# 4. Administrator Authentication

All administrator management endpoints require a valid JWT unless
explicitly marked as public.

## 4.1 Administrator Login

**Method:** POST

**Endpoint:** /api/v1/auth/login

**Access:** Public

**Description:** Authenticates an administrator and issues a JWT.

### Request Body

{
  "email": "admin@gateforge.dev",
  "password": "StrongPassword123!"
}

### Success Response

**Status:** 200 OK

{
  "success": true,
  "data": {
    "accessToken": "<JWT_TOKEN>",
    "tokenType": "Bearer",
    "expiresIn": 3600
  }
}

### Possible Errors

- 400 VALIDATION_ERROR
- 401 INVALID_CREDENTIALS
- 429 RATE_LIMIT_EXCEEDED
- 500 INTERNAL_SERVER_ERROR

Passwords must never be returned in API responses.

## 4.2 Get Current Administrator

**Method:** GET

**Endpoint:** /api/v1/auth/me

**Access:** Admin JWT

**Description:** Returns the currently authenticated administrator.

### Success Response

**Status:** 200 OK

{
  "success": true,
  "data": {
    "id": "admin-uuid",
    "email": "admin@gateforge.dev",
    "role": "ADMIN"
  }
}

### Possible Errors

- 401 UNAUTHORIZED
- 500 INTERNAL_SERVER_ERROR

---

# 5. API Client Management

All endpoints require administrator authentication.

## 5.1 Register API Client

**Method:** POST

**Endpoint:** /api/v1/clients

**Access:** Admin

**Description:** Creates a new API client.

### Request Body

{
  "name": "Amir Computers",
  "description": "E-commerce application API"
}

### Success Response

**Status:** 201 Created

{
  "success": true,
  "data": {
    "id": "client-uuid",
    "name": "Amir Computers",
    "description": "E-commerce application API",
    "isActive": true,
    "createdAt": "2026-12-21T10:00:00.000Z"
  }
}

### Possible Errors

- 400 VALIDATION_ERROR
- 401 UNAUTHORIZED
- 409 RESOURCE_CONFLICT
- 500 INTERNAL_SERVER_ERROR

## 5.2 List API Clients

**Method:** GET

**Endpoint:** /api/v1/clients

**Access:** Admin

**Description:** Returns a paginated list of API clients.

### Query Parameters

| Parameter | Type | Required | Description |
|---|---|---|---|
| page | Integer | No | Page number, default 1 |
| limit | Integer | No | Records per page, default 20, maximum 100 |
| active | Boolean | No | Filter by activation status |
| search | String | No | Search by client name |

### Example Request

GET /api/v1/clients?page=1&limit=20&active=true

### Success Response

**Status:** 200 OK

{
  "success": true,
  "data": [
    {
      "id": "client-uuid",
      "name": "Amir Computers",
      "isActive": true,
      "createdAt": "2026-12-21T10:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
  }
}

### Possible Errors

- 400 VALIDATION_ERROR
- 401 UNAUTHORIZED
- 500 INTERNAL_SERVER_ERROR

## 5.3 Get API Client

**Method:** GET

**Endpoint:** /api/v1/clients/:id

**Access:** Admin

**Description:** Retrieves one API client.

### Success Response

**Status:** 200 OK

{
  "success": true,
  "data": {
    "id": "client-uuid",
    "name": "Amir Computers",
    "description": "E-commerce application API",
    "isActive": true,
    "createdAt": "2026-12-21T10:00:00.000Z",
    "updatedAt": "2026-12-21T10:00:00.000Z"
  }
}

### Possible Errors

- 400 VALIDATION_ERROR
- 401 UNAUTHORIZED
- 404 RESOURCE_NOT_FOUND
- 500 INTERNAL_SERVER_ERROR

## 5.4 Update API Client

**Method:** PATCH

**Endpoint:** /api/v1/clients/:id

**Access:** Admin

**Description:** Updates client information.

### Request Body

{
  "name": "Amir Computers Updated",
  "description": "Updated application description"
}

All fields are optional, but at least one valid field must be supplied.

### Success Response

**Status:** 200 OK

{
  "success": true,
  "data": {
    "id": "client-uuid",
    "name": "Amir Computers Updated",
    "description": "Updated application description",
    "isActive": true
  }
}

### Possible Errors

- 400 VALIDATION_ERROR
- 401 UNAUTHORIZED
- 404 RESOURCE_NOT_FOUND
- 500 INTERNAL_SERVER_ERROR

## 5.5 Update Client Status

**Method:** PATCH

**Endpoint:** /api/v1/clients/:id/status

**Access:** Admin

**Description:** Activates or deactivates a client.

### Request Body

{
  "isActive": false
}

### Success Response

**Status:** 200 OK

{
  "success": true,
  "data": {
    "id": "client-uuid",
    "isActive": false
  }
}

Deactivated clients cannot authenticate through the gateway.

### Possible Errors

- 400 VALIDATION_ERROR
- 401 UNAUTHORIZED
- 404 RESOURCE_NOT_FOUND
- 500 INTERNAL_SERVER_ERROR

---

# 6. API Key Management

All key management endpoints require administrator authentication.

## 6.1 Generate API Key

**Method:** POST

**Endpoint:** /api/v1/clients/:id/keys

**Access:** Admin

**Description:** Generates a new API key for an existing client.

### Request Body

{
  "expiresAt": "2027-12-21T00:00:00.000Z"
}

expiresAt is optional. If omitted, the key does not have a configured
expiration date.

### Success Response

**Status:** 201 Created

{
  "success": true,
  "data": {
    "id": "key-uuid",
    "prefix": "gf_live_8a2",
    "secret": "gf_live_8a2_RANDOM_SECRET",
    "expiresAt": "2027-12-21T00:00:00.000Z"
  },
  "message": "Store this API key securely. It will not be shown again."
}

The secret is illustrative.

**Security Requirements:**
- Generate the secret using a cryptographically secure random generator.
- Store only a secure verifier/hash.
- Display the raw secret only once.
- Never return the raw secret from list or detail endpoints.
- Do not log the raw secret.

### Possible Errors

- 400 VALIDATION_ERROR
- 401 UNAUTHORIZED
- 404 RESOURCE_NOT_FOUND
- 409 RESOURCE_CONFLICT
- 500 INTERNAL_SERVER_ERROR

## 6.2 List Client API Keys

**Method:** GET

**Endpoint:** /api/v1/clients/:id/keys

**Access:** Admin

**Description:** Lists API key metadata for a client.

### Success Response

**Status:** 200 OK

{
  "success": true,
  "data": [
    {
      "id": "key-uuid",
      "prefix": "gf_live_8a2",
      "expiresAt": "2027-12-21T00:00:00.000Z",
      "lastUsedAt": null,
      "revokedAt": null,
      "createdAt": "2026-12-21T10:00:00.000Z"
    }
  ]
}

Raw API keys and key verifiers must never appear in this response.

### Possible Errors

- 401 UNAUTHORIZED
- 404 RESOURCE_NOT_FOUND
- 500 INTERNAL_SERVER_ERROR

## 6.3 Revoke API Key

**Method:** POST

**Endpoint:** /api/v1/keys/:keyId/revoke

**Access:** Admin

**Description:** Revokes an existing API key.

### Success Response

**Status:** 200 OK

{
  "success": true,
  "message": "API key revoked successfully."
}

Revoked keys must immediately fail gateway authentication.

### Possible Errors

- 401 UNAUTHORIZED
- 404 RESOURCE_NOT_FOUND
- 409 RESOURCE_CONFLICT
- 500 INTERNAL_SERVER_ERROR

---

# 7. Upstream Service Management

All endpoints require administrator authentication.

## 7.1 Register Upstream

**Method:** POST

**Endpoint:** /api/v1/upstreams

**Access:** Admin

**Description:** Registers an upstream API service.

### Request Body

{
  "name": "Users Service",
  "baseUrl": "https://users.example.com",
  "timeoutMs": 5000
}

### Success Response

**Status:** 201 Created

{
  "success": true,
  "data": {
    "id": "upstream-uuid",
    "name": "Users Service",
    "baseUrl": "https://users.example.com",
    "timeoutMs": 5000,
    "isActive": true
  }
}

### Possible Errors

- 400 VALIDATION_ERROR
- 401 UNAUTHORIZED
- 422 INVALID_CONFIGURATION
- 409 RESOURCE_CONFLICT
- 500 INTERNAL_SERVER_ERROR

## 7.2 List Upstreams

**Method:** GET

**Endpoint:** /api/v1/upstreams

**Access:** Admin

**Description:** Lists registered upstream services.

### Query Parameters

| Parameter | Type | Required | Description |
|---|---|---|---|
| page | Integer | No | Page number |
| limit | Integer | No | Records per page |
| active | Boolean | No | Filter by activation status |

### Success Response

**Status:** 200 OK

{
  "success": true,
  "data": [
    {
      "id": "upstream-uuid",
      "name": "Users Service",
      "baseUrl": "https://users.example.com",
      "timeoutMs": 5000,
      "isActive": true
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
  }
}

### Possible Errors

- 400 VALIDATION_ERROR
- 401 UNAUTHORIZED
- 500 INTERNAL_SERVER_ERROR

## 7.3 Get Upstream

**Method:** GET

**Endpoint:** /api/v1/upstreams/:id

**Access:** Admin

**Description:** Retrieves one upstream service.

### Possible Errors

- 401 UNAUTHORIZED
- 404 RESOURCE_NOT_FOUND
- 500 INTERNAL_SERVER_ERROR

## 7.4 Update Upstream

**Method:** PATCH

**Endpoint:** /api/v1/upstreams/:id

**Access:** Admin

**Description:** Updates upstream configuration.

### Request Body

{
  "name": "Users Service Updated",
  "timeoutMs": 7000
}

### Possible Errors

- 400 VALIDATION_ERROR
- 401 UNAUTHORIZED
- 404 RESOURCE_NOT_FOUND
- 422 INVALID_CONFIGURATION
- 500 INTERNAL_SERVER_ERROR

## 7.5 Update Upstream Status

**Method:** PATCH

**Endpoint:** /api/v1/upstreams/:id/status

**Access:** Admin

### Request Body

{
  "isActive": false
}

### Possible Errors

- 400 VALIDATION_ERROR
- 401 UNAUTHORIZED
- 404 RESOURCE_NOT_FOUND
- 500 INTERNAL_SERVER_ERROR

---

# 8. Gateway Route Management

All endpoints require administrator authentication.

## 8.1 Create Gateway Route

**Method:** POST

**Endpoint:** /api/v1/routes

**Access:** Admin

**Description:** Creates a route that maps an incoming path to an upstream.

### Request Body

{
  "name": "Users API",
  "upstreamId": "upstream-uuid",
  "pathPattern": "/gateway/users",
  "httpMethod": "GET"
}

### Success Response

**Status:** 201 Created

{
  "success": true,
  "data": {
    "id": "route-uuid",
    "name": "Users API",
    "upstreamId": "upstream-uuid",
    "pathPattern": "/gateway/users",
    "httpMethod": "GET",
    "isActive": true
  }
}

### Possible Errors

- 400 VALIDATION_ERROR
- 401 UNAUTHORIZED
- 404 RESOURCE_NOT_FOUND
- 409 RESOURCE_CONFLICT
- 422 INVALID_CONFIGURATION
- 500 INTERNAL_SERVER_ERROR

## 8.2 List Routes

**Method:** GET

**Endpoint:** /api/v1/routes

**Access:** Admin

**Description:** Lists configured gateway routes.

### Query Parameters

| Parameter | Type | Required | Description |
|---|---|---|---|
| page | Integer | No | Page number |
| limit | Integer | No | Records per page |
| upstreamId | UUID | No | Filter by upstream |
| active | Boolean | No | Filter by status |

### Possible Errors

- 400 VALIDATION_ERROR
- 401 UNAUTHORIZED
- 500 INTERNAL_SERVER_ERROR

## 8.3 Get Route

**Method:** GET

**Endpoint:** /api/v1/routes/:id

**Access:** Admin

### Possible Errors

- 401 UNAUTHORIZED
- 404 RESOURCE_NOT_FOUND
- 500 INTERNAL_SERVER_ERROR

## 8.4 Update Route

**Method:** PATCH

**Endpoint:** /api/v1/routes/:id

**Access:** Admin

### Request Body

{
  "name": "Users API Updated",
  "pathPattern": "/gateway/v2/users"
}

### Possible Errors

- 400 VALIDATION_ERROR
- 401 UNAUTHORIZED
- 404 RESOURCE_NOT_FOUND
- 409 RESOURCE_CONFLICT
- 422 INVALID_CONFIGURATION
- 500 INTERNAL_SERVER_ERROR

## 8.5 Update Route Status

**Method:** PATCH

**Endpoint:** /api/v1/routes/:id/status

**Access:** Admin

### Request Body

{
  "isActive": false
}

### Possible Errors

- 400 VALIDATION_ERROR
- 401 UNAUTHORIZED
- 404 RESOURCE_NOT_FOUND
- 500 INTERNAL_SERVER_ERROR

---

# 9. Rate Limit Management

All endpoints require administrator authentication.

## 9.1 Create Rate Limit Policy

**Method:** POST

**Endpoint:** /api/v1/clients/:id/rate-limit

**Access:** Admin

### Request Body

{
  "maxRequests": 100,
  "windowSeconds": 60
}

### Success Response

**Status:** 201 Created

{
  "success": true,
  "data": {
    "id": "policy-uuid",
    "clientId": "client-uuid",
    "maxRequests": 100,
    "windowSeconds": 60
  }
}

### Possible Errors

- 400 VALIDATION_ERROR
- 401 UNAUTHORIZED
- 404 RESOURCE_NOT_FOUND
- 409 RESOURCE_CONFLICT
- 500 INTERNAL_SERVER_ERROR

## 9.2 Get Client Rate Limit Policy

**Method:** GET

**Endpoint:** /api/v1/clients/:id/rate-limit

**Access:** Admin

### Possible Errors

- 401 UNAUTHORIZED
- 404 RESOURCE_NOT_FOUND
- 500 INTERNAL_SERVER_ERROR

## 9.3 Update Rate Limit Policy

**Method:** PATCH

**Endpoint:** /api/v1/clients/:id/rate-limit

**Access:** Admin

### Request Body

{
  "maxRequests": 200,
  "windowSeconds": 60
}

### Possible Errors

- 400 VALIDATION_ERROR
- 401 UNAUTHORIZED
- 404 RESOURCE_NOT_FOUND
- 500 INTERNAL_SERVER_ERROR

---

# 10. Gateway Request Processing

This is the main external-facing API of GateForge.

Gateway requests are authenticated using API keys.

## 10.1 Forward Request

**Method:** Supported HTTP methods

**Endpoint:** /gateway/*

**Access:** API Key

**Description:** Forwards a request to an administrator-configured
upstream service after authentication, rate limiting and route resolution.

### Example Request

GET /gateway/users HTTP/1.1
Host: gateforge.example.com
X-API-Key: YOUR_API_KEY
Accept: application/json

### Successful Response

The gateway returns the upstream service's response body,
status code and appropriate headers.

Example:

HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": 101,
  "name": "Ahmad",
  "email": "ahmad@example.com"
}

The response is not wrapped in a GateForge success/data envelope.

### Possible Errors

- 400 VALIDATION_ERROR
- 401 UNAUTHORIZED
- 403 FORBIDDEN
- 404 ROUTE_NOT_FOUND
- 413 REQUEST_TOO_LARGE
- 415 UNSUPPORTED_MEDIA_TYPE
- 429 RATE_LIMIT_EXCEEDED
- 502 UPSTREAM_ERROR
- 503 SERVICE_UNAVAILABLE
- 504 UPSTREAM_TIMEOUT

### Gateway Requirements

- Reject missing or invalid API keys.
- Reject expired or revoked API keys.
- Reject requests from inactive clients.
- Apply the client's rate-limit policy.
- Match only configured active routes.
- Validate upstream destination safety.
- Enforce request size limits.
- Enforce upstream timeouts.
- Avoid forwarding sensitive headers.
- Record request metadata without exposing secrets.

---

# 11. Analytics Endpoints

All analytics endpoints require administrator authentication.

## 11.1 Analytics Overview

**Method:** GET

**Endpoint:** /api/v1/analytics/overview

**Access:** Admin

**Description:** Returns overall gateway traffic statistics.

### Success Response

**Status:** 200 OK

{
  "success": true,
  "data": {
    "totalRequests": 12500,
    "successfulRequests": 11800,
    "failedRequests": 700,
    "averageLatencyMs": 145
  }
}

## 11.2 Request History

**Method:** GET

**Endpoint:** /api/v1/analytics/requests

**Access:** Admin

### Query Parameters

| Parameter | Type | Required | Description |
|---|---|---|---|
| page | Integer | No | Page number |
| limit | Integer | No | Records per page |
| clientId | UUID | No | Filter by client |
| routeId | UUID | No | Filter by route |
| statusCode | Integer | No | Filter by HTTP status |
| from | ISO Date | No | Start timestamp |
| to | ISO Date | No | End timestamp |

### Success Response

**Status:** 200 OK

{
  "success": true,
  "data": [
    {
      "id": "request-log-uuid",
      "clientId": "client-uuid",
      "routeId": "route-uuid",
      "statusCode": 200,
      "latencyMs": 145,
      "method": "GET",
      "requestPath": "/gateway/users",
      "createdAt": "2026-12-21T10:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
  }
}

## 11.3 Client Analytics

**Method:** GET

**Endpoint:** /api/v1/analytics/clients/:id

**Access:** Admin

**Description:** Returns usage statistics for one API client.

### Possible Errors

- 401 UNAUTHORIZED
- 404 RESOURCE_NOT_FOUND
- 500 INTERNAL_SERVER_ERROR

---

# 12. Pagination Standard

List endpoints support pagination.

### Query Parameters

| Parameter | Default | Maximum |
|---|---|---|
| page | 1 | Positive integer |
| limit | 20 | 100 |

### Example

GET /api/v1/clients?page=1&limit=20

### Response Metadata

{
  "page": 1,
  "limit": 20,
  "total": 100,
  "totalPages": 5
}

Invalid page or limit values must return VALIDATION_ERROR.

---

# 13. Security Requirements

1. Administrator endpoints require JWT authentication.
2. Gateway endpoints require API key authentication.
3. Administrator and client credentials must remain separate.
4. Raw API keys must never be stored in the database.
5. API keys must only be revealed during creation.
6. Sensitive headers must not be logged or forwarded blindly.
7. Upstream destinations must be administrator-configured.
8. SSRF protections must be applied before forwarding requests.
9. Request body size limits must be enforced.
10. Upstream request timeouts must be enforced.
11. Rate limiting must use shared Redis state.
12. Error responses must not expose internal implementation details.
13. Administrative login must be rate limited.
14. Production communication must use HTTPS.

---

# 14. API Documentation

Swagger/OpenAPI will be used to document the administrative API
and gateway behavior.

The API documentation should describe:
- Available endpoints
- HTTP methods
- Authentication requirements
- Request schemas
- Response schemas
- Status codes
- Error responses
- Query parameters

---

# 15. Future API Improvements

The following features are outside the initial MVP:

- API key rotation workflows
- More granular administrator permissions
- Route-specific rate limiting
- Advanced caching controls
- API version management
- Webhook notifications
- Bulk client operations
- Advanced analytics filters
- Upstream health-check endpoints

---

# 16. Summary

The GateForge REST API separates administrative management
from external gateway request processing.

Administrative endpoints manage clients, API keys, upstreams,
routes, rate limits and analytics.

Gateway endpoints authenticate external clients, enforce
traffic policies and forward requests to configured upstreams.

The API contract prioritizes consistency, security,
predictable error handling and future extensibility.
