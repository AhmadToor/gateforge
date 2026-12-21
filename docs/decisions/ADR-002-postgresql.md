
# ADR-002: Use PostgreSQL as the Primary Database

- Status: Accepted
- Date: 2026-12-21

## Context

GateForge needs persistent storage for administrators,
API clients, API keys, upstream services, routes and
request analytics.

These records have relationships and require reliable
transactions and data integrity.

## Decision

Use PostgreSQL as the primary relational database.
Use Prisma as the database ORM and schema management tool.

PostgreSQL will be the source of truth for persistent
application data.

## Alternatives Considered

1. MongoDB
2. MySQL
3. PostgreSQL

## Consequences

Positive:
- Relational data modelling and foreign key constraints.
- Transaction support.
- Indexing and querying capabilities.
- Suitable for structured gateway configuration.

Negative:
- Requires relational schema design and migrations.
- Requires database connection management.
- Analytics data growth will require retention and indexing
  strategies.
