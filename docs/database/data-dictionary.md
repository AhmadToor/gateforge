
# GateForge — Database Data Dictionary

## 1. Overview

This document defines the database entities, attributes, data types,
constraints, relationships, primary keys, foreign keys and indexes
used by GateForge.

GateForge uses PostgreSQL as its primary relational database and
Prisma as its ORM and database migration tool.

All primary entity identifiers use UUIDs.

All timestamps are stored in UTC.

---

## 2. Database Entities

The initial database consists of seven primary entities:

1. Admins
2. API Clients
3. API Keys
4. Upstream Services
5. Gateway Routes
6. Rate Limit Policies
7. Request Logs

---

## 3. Entity Definitions

### 3.1 Admins

**Purpose:** Stores administrator accounts that manage GateForge.

| Field | Data Type | Constraints | Description |
|---|---|---|---|
| id | UUID | Primary Key, NOT NULL | Unique administrator identifier |
| email | VARCHAR(255) | UNIQUE, NOT NULL | Administrator login email |
| password_hash | VARCHAR(255) | NOT NULL | Securely hashed password |
| role | VARCHAR(30) | NOT NULL, DEFAULT 'ADMIN' | Administrator role |
| created_at | TIMESTAMP | NOT NULL | Account creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last account update timestamp |

**Business Rules:**
- Every administrator must have a unique email address.
- Passwords must never be stored in plaintext.
- Only authenticated administrators can access protected management endpoints.
- The initial version supports the ADMIN role.

### 3.2 API Clients

**Purpose:** Represents applications or customers consuming GateForge APIs.

| Field | Data Type | Constraints | Description |
|---|---|---|---|
| id | UUID | Primary Key, NOT NULL | Unique client identifier |
| name | VARCHAR(150) | NOT NULL | Client or application name |
| description | TEXT | NULL | Optional client description |
| is_active | BOOLEAN | NOT NULL, DEFAULT TRUE | Client activation status |
| created_at | TIMESTAMP | NOT NULL | Client creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last client update timestamp |

**Business Rules:**
- A client can own multiple API keys.
- Inactive clients cannot authenticate through the gateway.
- Deactivating a client prevents all its keys from being used.
- Client records should be retained when historical request logs refer to them.

### 3.3 API Keys

**Purpose:** Stores API key metadata and secure verification data.

| Field | Data Type | Constraints | Description |
|---|---|---|---|
| id | UUID | Primary Key, NOT NULL | Unique API key identifier |
| client_id | UUID | Foreign Key, NOT NULL | Client that owns the key |
| key_prefix | VARCHAR(20) | NOT NULL | Non-secret identifier prefix |
| key_hash | VARCHAR(255) | UNIQUE, NOT NULL | Secure key verifier |
| expires_at | TIMESTAMP | NULL | Optional key expiration time |
| last_used_at | TIMESTAMP | NULL | Last successful authentication time |
| revoked_at | TIMESTAMP | NULL | Key revocation timestamp |
| created_at | TIMESTAMP | NOT NULL | Key creation timestamp |

**Foreign Key:**
- client_id references API_CLIENTS(id).

**Business Rules:**
- Each API key belongs to exactly one client.
- A client can have multiple API keys.
- Raw API keys must never be stored in the database.
- The raw key is displayed only once during generation.
- Revoked or expired keys cannot authenticate requests.
- Keys belonging to inactive clients cannot authenticate requests.
- The key verifier strategy must support secure verification without
  exposing the original secret.
- Revocation must be reflected immediately in authentication decisions.

### 3.4 Upstream Services

**Purpose:** Stores destination API services to which GateForge forwards requests.

| Field | Data Type | Constraints | Description |
|---|---|---|---|
| id | UUID | Primary Key, NOT NULL | Unique upstream identifier |
| name | VARCHAR(150) | NOT NULL | Upstream service name |
| base_url | VARCHAR(2048) | NOT NULL | Configured upstream base URL |
| is_active | BOOLEAN | NOT NULL, DEFAULT TRUE | Upstream activation status |
| timeout_ms | INTEGER | NOT NULL, DEFAULT 5000 | Maximum upstream request duration |
| created_at | TIMESTAMP | NOT NULL | Upstream creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last upstream update timestamp |

**Business Rules:**
- An upstream can be associated with multiple gateway routes.
- Only active upstream services can receive forwarded requests.
- Base URLs must be administrator-configured.
- Only approved URL schemes and destinations are permitted.
- Private, loopback, link-local and cloud metadata destinations
  must be blocked unless explicitly and safely supported.
- DNS resolution and resolved IP addresses must be validated to
  prevent SSRF and DNS rebinding.
- Upstream requests must respect configured timeouts.

### 3.5 Gateway Routes

**Purpose:** Defines how incoming gateway requests map to upstream services.

| Field | Data Type | Constraints | Description |
|---|---|---|---|
| id | UUID | Primary Key, NOT NULL | Unique route identifier |
| upstream_id | UUID | Foreign Key, NOT NULL | Destination upstream service |
| name | VARCHAR(150) | NOT NULL | Human-readable route name |
| path_pattern | VARCHAR(255) | NOT NULL | Incoming request path pattern |
| http_method | VARCHAR(10) | NOT NULL | Allowed HTTP method |
| is_active | BOOLEAN | NOT NULL, DEFAULT TRUE | Route activation status |
| created_at | TIMESTAMP | NOT NULL | Route creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last route update timestamp |

**Foreign Key:**
- upstream_id references UPSTREAM_SERVICES(id).

**Business Rules:**
- Every route belongs to exactly one upstream service.
- An upstream service can have multiple routes.
- Only active routes pointing to active upstreams can be used.
- Route matching must be deterministic.
- Conflicting active routes must be prevented.
- HTTP methods must be validated.
- The path mapping strategy must be explicitly defined.
- Clients cannot provide arbitrary destination URLs.

**Example:**

| Gateway Path | Upstream Base URL | Forwarded Path |
|---|---|---|
| /gateway/users | https://users.example.com | /users |
| /gateway/products | https://products.example.com | /products |

The initial routing implementation uses a documented prefix-stripping
strategy. Incoming paths are mapped to their configured upstream paths.

### 3.6 Rate Limit Policies

**Purpose:** Defines request limits for individual API clients.

| Field | Data Type | Constraints | Description |
|---|---|---|---|
| id | UUID | Primary Key, NOT NULL | Unique policy identifier |
| client_id | UUID | Foreign Key, NOT NULL | Client receiving the policy |
| max_requests | INTEGER | NOT NULL | Maximum allowed requests |
| window_seconds | INTEGER | NOT NULL | Time window in seconds |
| created_at | TIMESTAMP | NOT NULL | Policy creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last policy update timestamp |

**Foreign Key:**
- client_id references API_CLIENTS(id).

**Business Rules:**
- Every policy belongs to one API client.
- A client can have multiple policies.
- max_requests must be greater than zero.
- window_seconds must be greater than zero.
- Redis is responsible for runtime rate-limit counters.
- PostgreSQL stores persistent policy configuration.
- The initial version supports client-wide rate limits.
- If route-specific policies are introduced later, policy precedence
  must be clearly defined.

**Example:**

A policy with max_requests = 100 and window_seconds = 60 allows
100 requests per 60-second sliding window.

### 3.7 Request Logs

**Purpose:** Stores gateway request metadata for monitoring and analytics.

| Field | Data Type | Constraints | Description |
|---|---|---|---|
| id | UUID | Primary Key, NOT NULL | Unique request log identifier |
| client_id | UUID | Foreign Key, NULL | Identified API client |
| route_id | UUID | Foreign Key, NULL | Matched gateway route |
| status_code | INTEGER | NOT NULL | HTTP response status |
| latency_ms | INTEGER | NOT NULL | Total request processing duration |
| method | VARCHAR(10) | NOT NULL | HTTP method |
| request_path | VARCHAR(2048) | NOT NULL | Requested gateway path |
| created_at | TIMESTAMP | NOT NULL | Request timestamp |

**Foreign Keys:**
- client_id references API_CLIENTS(id).
- route_id references GATEWAY_ROUTES(id).

**Business Rules:**
- A client can generate multiple request logs.
- A route can receive multiple requests.
- client_id can be NULL when the client cannot be identified.
- route_id can be NULL when no route matches.
- Logs should include failed requests when safely possible.
- Raw API keys, passwords and authorization headers must never be logged.
- Complete request bodies should not be stored in ordinary request logs.
- Request logs should follow a defined retention policy.

---

## 4. Relationships

| Parent Entity | Child Entity | Relationship | Description |
|---|---|---|---|
| API_CLIENTS | API_KEYS | One-to-Many | One client can own multiple keys |
| API_CLIENTS | RATE_LIMIT_POLICIES | One-to-Many | One client can have multiple policies |
| UPSTREAM_SERVICES | GATEWAY_ROUTES | One-to-Many | One upstream can serve multiple routes |
| API_CLIENTS | REQUEST_LOGS | One-to-Many | One client can generate multiple request logs |
| GATEWAY_ROUTES | REQUEST_LOGS | One-to-Many | One route can receive multiple requests |

ADMIN records are independent in the initial database model.

---

## 5. Primary Keys

Every entity uses a UUID primary key.

| Entity | Primary Key |
|---|---|
| ADMINS | id |
| API_CLIENTS | id |
| API_KEYS | id |
| UPSTREAM_SERVICES | id |
| GATEWAY_ROUTES | id |
| RATE_LIMIT_POLICIES | id |
| REQUEST_LOGS | id |

**Reason for UUIDs:**
- Provides globally unique identifiers.
- Avoids exposing sequential record counts.
- Supports future data imports and distributed operations.
- Works well with PostgreSQL and Prisma.

---

## 6. Foreign Keys

| Table | Foreign Key | References |
|---|---|---|
| API_KEYS | client_id | API_CLIENTS(id) |
| RATE_LIMIT_POLICIES | client_id | API_CLIENTS(id) |
| GATEWAY_ROUTES | upstream_id | UPSTREAM_SERVICES(id) |
| REQUEST_LOGS | client_id | API_CLIENTS(id) |
| REQUEST_LOGS | route_id | GATEWAY_ROUTES(id) |

Foreign keys maintain referential integrity between related records.

Historical records should be preserved. Prefer deactivation or restricted
deletion rather than cascading deletion of clients, routes or upstreams
that have associated request history.

---

## 7. Indexing Strategy

Indexes are added to frequently searched and filtered columns.

| Table | Index | Reason |
|---|---|---|
| ADMINS | email UNIQUE | Fast administrator login |
| API_KEYS | key_hash UNIQUE | API key lookup |
| API_KEYS | client_id | Find keys belonging to a client |
| API_CLIENTS | is_active | Filter active clients |
| GATEWAY_ROUTES | upstream_id | Find routes for an upstream |
| GATEWAY_ROUTES | http_method, path_pattern | Route matching |
| RATE_LIMIT_POLICIES | client_id | Find client policies |
| REQUEST_LOGS | created_at | Time-based analytics |
| REQUEST_LOGS | client_id, created_at | Client usage history |
| REQUEST_LOGS | route_id, created_at | Route usage history |

Indexes should be verified against actual database queries.
Unnecessary indexes increase storage and write overhead.

---

## 8. Data Integrity and Constraints

The database should enforce the following rules:

1. Administrator email addresses must be unique.
2. API key hashes must be unique.
3. API keys must reference existing clients.
4. Routes must reference existing upstream services.
5. Rate-limit policies must reference existing clients.
6. Request log relationships may be NULL.
7. max_requests must be greater than zero.
8. window_seconds must be greater than zero.
9. timeout_ms must be greater than zero.
10. All required timestamps must be populated.
11. Route conflicts must be prevented.
12. Sensitive credentials must never be stored in plaintext.

---

## 9. Data Retention

Request logs can grow rapidly as gateway traffic increases.

The initial implementation should:
- Store request metadata only.
- Avoid storing sensitive payloads.
- Support time-based filtering.
- Define a configurable retention period before production.
- Consider partitioning or archival when log volume grows.

---

## 10. Future Database Improvements

The following features are outside the initial database scope:

- Multiple administrator roles and permissions.
- Audit log records for administrative actions.
- Route-specific rate-limit policies.
- Per-client access permissions.
- Advanced analytics aggregation tables.
- Request correlation IDs.
- API key labels and descriptions.
- Upstream health-check history.

These can be introduced through future database migrations.

---

## 11. Summary

PostgreSQL is the persistent source of truth for GateForge.

Prisma manages schema definitions, relationships and migrations.

Redis stores temporary runtime state such as rate-limit counters
and cached responses.

The database design prioritizes:
- Data integrity
- Secure credential storage
- Clear entity relationships
- Query performance
- Historical record preservation
- Future extensibility
