#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

COMPOSE_FILE="infra/docker-compose.yml"

echo "==> Bringing up containers..."
docker compose -f "$COMPOSE_FILE" up -d

echo "==> Waiting for Postgres to be healthy..."
until [ "$(docker inspect -f '{{.State.Health.Status}}' cdc-postgres 2>/dev/null)" = "healthy" ]; do
  sleep 2
done

echo "==> Initializing database schema..."
docker compose -f "$COMPOSE_FILE" exec -T postgres psql -U postgres -d cdc < infra/postgres/init.sql

echo "==> Registering Debezium connector..."
CONNECT_URL=http://localhost:8083 bash infra/debezium/register-connector.sh

echo
echo "==> Stack is up."
echo "    Postgres:      localhost:5432  (user=postgres pass=postgres db=cdc)"
echo "    Kafka:         localhost:9092"
echo "    Kafka Connect: localhost:8083"
