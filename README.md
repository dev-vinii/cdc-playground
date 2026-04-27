# cdc-playground

A learning project to apply Change Data Capture (CDC) end to end:

```
producer-api  --writes-->  Postgres  --WAL-->  Debezium  --events-->  Kafka  --consumes-->  sync-worker  --projects-->  search_index
```

## Stack

- **Postgres 16** with logical replication (`wal_level=logical`)
- **Debezium 2.7.3.Final** (Kafka Connect)
- **Kafka** (Confluent 7.6 + Zookeeper)
- **Node 20 + TypeScript**, pnpm workspaces
- **Fastify + Drizzle ORM + Zod** (producer API), **KafkaJS** (consumer)

## Layout

`producer-api` follows a layered architecture (domain / application / infrastructure / interfaces):

```
apps/
  producer-api/
    src/
      server.ts                              # bootstrap (fastify + autoload + swagger)
      infrastructure/db/{index,schema}.ts    # drizzle client + schema
      domain/
        entities/order.entity.ts
        repositories/order.repository.ts
      application/use-cases/order/
        {create,list,update,delete}-order.ts
        dto/{create,update}-order.dto.ts     # zod
      interfaces/http/
        controllers/order.ts
        routes/order.ts                      # autoloaded under /api
        schemas/error.schema.ts              # shared zod error responses
    drizzle.config.ts
  sync-worker/                               # KafkaJS consumer -> search_index
packages/
  shared/                                    # CDC envelope + Order types
infra/
  docker-compose.yml
  postgres/init.sql
  debezium/orders-connector.json
start.sh                                     # one-shot bootstrap: infra + schema + connector
```

## Prereqs

- Docker + Docker Compose
- Node 20+, pnpm 9+
- `jq` (for connector status output)

## Quickstart

```bash
pnpm install
cp apps/producer-api/.env.example apps/producer-api/.env

# 1. One-shot bootstrap: brings up infra, runs init.sql, registers the Debezium connector
pnpm start
# (equivalent to: pnpm infra:up && pnpm db:init && pnpm connector:register)

# 2. In two separate terminals:
pnpm dev:api      # Fastify on :8080, Swagger UI at /docs
pnpm dev:worker   # KafkaJS consumer
```

## Try it

All routes are prefixed with `/api`.

```bash
# Insert -> CDC "c" event -> sync-worker upserts into search_index
curl -X POST localhost:8080/api/orders \
  -H 'content-type: application/json' \
  -d '{"customer":"alice","product":"book","quantity":2,"priceCents":1999}'

# Update -> CDC "u" event
curl -X PUT localhost:8080/api/orders/1 \
  -H 'content-type: application/json' \
  -d '{"status":"shipped"}'

# Delete -> CDC "d" event -> sync-worker removes from search_index
curl -X DELETE localhost:8080/api/orders/1

# Inspect the projection
docker compose -f infra/docker-compose.yml exec postgres \
  psql -U postgres -d cdc -c 'SELECT * FROM search_index;'
```

Browse the OpenAPI spec at http://localhost:8080/docs.

## Useful commands

```bash
pnpm infra:logs                          # tail all infra logs
pnpm connector:status                    # check Debezium connector status
pnpm infra:down                          # stop and wipe volumes

pnpm --filter producer-api db:push       # push drizzle schema to db
pnpm --filter producer-api db:generate   # generate migration from schema
```

## Concepts to play with

- Stop the worker, write more orders, restart it — events are replayed from the consumer offset.
- Set `fromBeginning: false` and a fresh consumer group to see only new events.
- Add a second table, extend the connector's `table.include.list`.
- Crash the worker mid-batch and observe at-least-once delivery (idempotent upsert handles it).
