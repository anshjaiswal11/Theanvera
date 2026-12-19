CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  name text NOT NULL,
  password_hash text NOT NULL,
  recovery_hash text NOT NULL,
  address jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash text PRIMARY KEY,
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE,
  staff boolean NOT NULL DEFAULT false,
  expires_at timestamptz NOT NULL,
  CHECK (staff = (customer_id IS NULL))
);

CREATE TABLE IF NOT EXISTS orders (
  id text PRIMARY KEY,
  customer_id uuid NOT NULL REFERENCES customers(id),
  request_id uuid NOT NULL,
  items jsonb NOT NULL,
  address jsonb NOT NULL,
  notes text NOT NULL,
  subtotal integer NOT NULL CHECK (subtotal > 0),
  shipping integer CHECK (shipping >= 0),
  status text NOT NULL DEFAULT 'Received'
    CHECK (status IN ('Received','Confirmed','Packed','Shipped','Delivered','Cancelled')),
  paid boolean NOT NULL DEFAULT false,
  carrier text,
  tracking text,
  history jsonb NOT NULL,
  claim jsonb,
  revision integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (customer_id, request_id)
);
CREATE INDEX IF NOT EXISTS customer_orders ON orders(customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS order_dates ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);
CREATE TABLE IF NOT EXISTS request_limits (
  bucket text PRIMARY KEY,
  attempts integer NOT NULL,
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS limit_expiry ON request_limits(expires_at);

-- Only the server-side table owner should access customer data.
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE request_limits ENABLE ROW LEVEL SECURITY;
