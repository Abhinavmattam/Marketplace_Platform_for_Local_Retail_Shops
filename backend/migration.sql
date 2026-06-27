-- ============================================================
-- PostgreSQL Schema for Marketplace Platform for Local Retail Shops
-- Compatible with Supabase
-- ============================================================

-- USERS TABLE (shop owners + customers)
CREATE TABLE IF NOT EXISTS users (
    id          SERIAL PRIMARY KEY,
    name        TEXT        NOT NULL,
    "shopName"  TEXT,
    location    TEXT,
    email       TEXT        UNIQUE NOT NULL,
    username    TEXT        UNIQUE NOT NULL,
    password    TEXT        NOT NULL,
    role        TEXT        NOT NULL DEFAULT 'shop' CHECK (role IN ('shop', 'customer')),
    latitude    DOUBLE PRECISION,
    longitude   DOUBLE PRECISION,
    address     TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes on frequently queried columns
CREATE INDEX IF NOT EXISTS idx_users_email      ON users (email);
CREATE INDEX IF NOT EXISTS idx_users_username   ON users (username);
CREATE INDEX IF NOT EXISTS idx_users_role       ON users (role);

-- PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS products (
    id               SERIAL PRIMARY KEY,
    "userId"         INTEGER      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    name             TEXT         NOT NULL,
    "companyName"    TEXT,
    price            NUMERIC(12,2) NOT NULL CHECK (price >= 0),
    "discountedPrice" NUMERIC(12,2) CHECK ("discountedPrice" >= 0),
    "imageUrl"       TEXT,
    created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_userid ON products ("userId");

-- ORDERS TABLE
CREATE TABLE IF NOT EXISTS orders (
    id                SERIAL PRIMARY KEY,
    "userId"          INTEGER      NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    "customerId"      INTEGER      REFERENCES users (id) ON DELETE SET NULL,
    "customerName"    TEXT         NOT NULL,
    "customerAddress" TEXT,
    latitude          DOUBLE PRECISION,
    longitude         DOUBLE PRECISION,
    products          JSONB        NOT NULL,
    "totalAmount"     NUMERIC(12,2) NOT NULL CHECK ("totalAmount" >= 0),
    status            TEXT         NOT NULL DEFAULT 'incoming' CHECK (status IN ('incoming','accepted','processing','reached','completed','rejected','archived')),
    "createdAt"       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_userid     ON orders ("userId");
CREATE INDEX IF NOT EXISTS idx_orders_customerid ON orders ("customerId");
CREATE INDEX IF NOT EXISTS idx_orders_status     ON orders (status);

-- ============================================================
-- PATCH: Update status CHECK constraint for existing tables
-- Safe to re-run — drops old constraint and recreates it.
-- ============================================================
DO $$
BEGIN
    -- Drop old constraint (may have a generated name) if it exists
    IF EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'orders'::regclass
          AND conname = 'orders_status_check'
    ) THEN
        ALTER TABLE orders DROP CONSTRAINT orders_status_check;
    END IF;

    -- Add the full constraint
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'orders'::regclass
          AND conname = 'orders_status_check_v2'
    ) THEN
        ALTER TABLE orders ADD CONSTRAINT orders_status_check_v2
            CHECK (status IN ('incoming','accepted','processing','reached','completed','rejected','archived'));
    END IF;
END
$$;

