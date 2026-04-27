CREATE TABLE IF NOT EXISTS orders (
  id          BIGSERIAL PRIMARY KEY,
  customer    TEXT NOT NULL,
  product     TEXT NOT NULL,
  quantity    INT  NOT NULL,
  price_cents INT  NOT NULL,
  status      TEXT NOT NULL DEFAULT 'pending',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE orders REPLICA IDENTITY FULL;

CREATE TABLE IF NOT EXISTS search_index (
  order_id    BIGINT PRIMARY KEY,
  payload     JSONB  NOT NULL,
  indexed_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
