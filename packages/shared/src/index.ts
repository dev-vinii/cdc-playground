export type Order = {
  id: number;
  customer: string;
  product: string;
  quantity: number;
  price_cents: number;
  status: string;
  created_at: string;
  updated_at: string;
};

export type CdcOp = "c" | "u" | "d" | "r";

export type DebeziumEnvelope<T> = {
  before: T | null;
  after: T | null;
  source: {
    db: string;
    schema: string;
    table: string;
    ts_ms: number;
    lsn?: number;
  };
  op: CdcOp;
  ts_ms: number;
};

export type OrderCdcEvent = DebeziumEnvelope<Order>;
