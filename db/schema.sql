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

CREATE TABLE IF NOT EXISTS reviews (
  customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  product_id text NOT NULL,
  stars smallint NOT NULL CHECK (stars BETWEEN 1 AND 5),
  body text NOT NULL CHECK (char_length(trim(body)) BETWEEN 5 AND 800),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (customer_id, product_id)
);
CREATE INDEX IF NOT EXISTS product_reviews ON reviews(product_id, updated_at DESC);
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS offline_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id text NOT NULL,
  stars smallint NOT NULL CHECK (stars BETWEEN 1 AND 5),
  body text NOT NULL CHECK (char_length(trim(body)) BETWEEN 5 AND 800),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, body)
);
ALTER TABLE offline_reviews ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE VIEW store_reviews WITH (security_invoker = true) AS
  SELECT customer_id AS id, product_id, stars, body, updated_at, true AS verified
  FROM reviews
  UNION ALL
  SELECT id, product_id, stars, body, created_at, false
  FROM offline_reviews;

CREATE TABLE IF NOT EXISTS custom_nails (
  id text PRIMARY KEY,
  request_key uuid UNIQUE NOT NULL,
  name text NOT NULL,
  phone text NOT NULL CHECK (phone ~ '^[6-9][0-9]{9}$'),
  preferences text NOT NULL DEFAULT '',
  design bytea NOT NULL,
  outfit bytea,
  status text NOT NULL DEFAULT 'New'
    CHECK (status IN ('New','Contacted','Designing','Completed','Closed')),
  revision integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE custom_nails ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS custom_nails_dates ON custom_nails(created_at DESC);

-- Razorpay amounts from the gateway are paise. Catalogue and shipping are rupees.
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS gateway_mode text CHECK (gateway_mode IN ('live','test')),
  ADD COLUMN IF NOT EXISTS gateway_order text UNIQUE,
  ADD COLUMN IF NOT EXISTS gateway_payment text UNIQUE,
  ADD COLUMN IF NOT EXISTS paid_at timestamptz,
  ADD COLUMN IF NOT EXISTS refunded_paise integer NOT NULL DEFAULT 0 CHECK (refunded_paise >= 0);

ALTER TABLE orders ADD COLUMN IF NOT EXISTS promotion text;
-- Prevent two simultaneous first-order checkouts from reserving the same coupon.
CREATE UNIQUE INDEX IF NOT EXISTS welcome_per_customer ON orders(customer_id, gateway_mode)
  WHERE promotion = 'ANVERA5' AND gateway_order IS NOT NULL AND status <> 'Cancelled';
