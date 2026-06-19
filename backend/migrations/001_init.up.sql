CREATE TABLE IF NOT EXISTS categories (
    id         SERIAL PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    slug       VARCHAR(100) UNIQUE NOT NULL,
    icon_url   TEXT,
    sort_order INT         DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
    id            SERIAL PRIMARY KEY,
    category_id   INT REFERENCES categories (id),
    name          VARCHAR(255)   NOT NULL,
    description   TEXT,
    price_per_day NUMERIC(10, 2) NOT NULL,
    stock         INT            NOT NULL DEFAULT 0,
    is_active     BOOLEAN        DEFAULT true,
    is_popular    BOOLEAN        DEFAULT false,
    images        TEXT[]         DEFAULT '{}',
    created_at    TIMESTAMPTZ    DEFAULT now(),
    updated_at    TIMESTAMPTZ    DEFAULT now(),
    deleted_at    TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS orders (
    id           SERIAL PRIMARY KEY,
    client_name  VARCHAR(255)   NOT NULL,
    phone        VARCHAR(30)    NOT NULL,
    email        VARCHAR(255),
    address      TEXT           NOT NULL,
    start_date   DATE           NOT NULL,
    end_date     DATE           NOT NULL,
    comment      TEXT,
    total_amount NUMERIC(12, 2),
    status       VARCHAR(20)    NOT NULL DEFAULT 'new',
    created_at   TIMESTAMPTZ    DEFAULT now(),
    updated_at   TIMESTAMPTZ    DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
    id            SERIAL PRIMARY KEY,
    order_id      INT            REFERENCES orders (id) ON DELETE CASCADE,
    product_id    INT            REFERENCES products (id),
    product_name  VARCHAR(255)   NOT NULL,
    price_per_day NUMERIC(10, 2) NOT NULL,
    quantity      INT            NOT NULL,
    subtotal      NUMERIC(12, 2) NOT NULL
);

CREATE TABLE IF NOT EXISTS callbacks (
    id         SERIAL PRIMARY KEY,
    name       VARCHAR(255) NOT NULL,
    phone      VARCHAR(30)  NOT NULL,
    is_handled BOOLEAN      DEFAULT false,
    created_at TIMESTAMPTZ  DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admins (
    id            SERIAL PRIMARY KEY,
    username      VARCHAR(100) UNIQUE NOT NULL,
    password_hash TEXT         NOT NULL,
    created_at    TIMESTAMPTZ  DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products (category_id);
CREATE INDEX IF NOT EXISTS idx_products_active_popular ON products (is_active, is_popular);
CREATE INDEX IF NOT EXISTS idx_products_deleted ON products (deleted_at);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders (created_at);
