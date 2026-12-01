-- Migration: 001_create_visitors_table.sql
-- Target: Neon PostgreSQL

CREATE TABLE IF NOT EXISTS visitors (
  visitor_id UUID PRIMARY KEY,
  first_visit_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_visit_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_visitors_last_visit_at
  ON visitors (last_visit_at DESC);
