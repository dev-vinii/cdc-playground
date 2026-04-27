import type { OrderCdcEvent } from "@cdc/shared";
import { Kafka, logLevel } from "kafkajs";
import { Pool } from "pg";

const TOPIC = process.env.CDC_TOPIC ?? "cdc.public.orders";

const kafka = new Kafka({
  clientId: "sync-worker",
  brokers: [process.env.KAFKA_BROKER ?? "localhost:9092"],
  logLevel: logLevel.INFO,
});

const pool = new Pool({
  host: process.env.PGHOST ?? "localhost",
  port: Number(process.env.PGPORT ?? 5432),
  user: process.env.PGUSER ?? "postgres",
  password: process.env.PGPASSWORD ?? "postgres",
  database: process.env.PGDATABASE ?? "cdc",
});

async function applyEvent(event: OrderCdcEvent) {
  const { op, after, before } = event;

  if (op === "c" || op === "u" || op === "r") {
    if (!after) return;
    await pool.query(
      `INSERT INTO search_index (order_id, payload, indexed_at)
       VALUES ($1, $2, now())
       ON CONFLICT (order_id)
       DO UPDATE SET payload = EXCLUDED.payload, indexed_at = now()`,
      [after.id, after],
    );
    console.log(`[${op}] indexed order ${after.id}`);
    return;
  }

  if (op === "d") {
    const id = before?.id;
    if (id == null) return;
    await pool.query("DELETE FROM search_index WHERE order_id = $1", [id]);
    console.log(`[d] removed order ${id} from index`);
  }
}

async function main() {
  const consumer = kafka.consumer({ groupId: "sync-worker" });
  await consumer.connect();
  await consumer.subscribe({ topic: TOPIC, fromBeginning: true });

  await consumer.run({
    eachMessage: async ({ message }) => {
      if (!message.value) return;
      const parsed = JSON.parse(message.value.toString());
      // Debezium with JsonConverter (schemas.enable=true by default) wraps the
      // envelope under "payload". We handle both shapes for safety.
      const envelope: OrderCdcEvent = parsed.payload ?? parsed;
      await applyEvent(envelope);
    },
  });

  console.log(`sync-worker listening on ${TOPIC}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
