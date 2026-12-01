-- Migration: 002_add_visitor_telemetry.sql
-- Target: Neon PostgreSQL
-- Non-destructive additive migration extending visitors for consented telemetry.
-- Note: Raw IP addresses and exact GPS coordinates (latitude/longitude/accuracy)
-- are intentionally excluded.

ALTER TABLE visitors
  ADD COLUMN IF NOT EXISTS revisit_count INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS browser_name VARCHAR(120),
  ADD COLUMN IF NOT EXISTS browser_version VARCHAR(64),
  ADD COLUMN IF NOT EXISTS operating_system VARCHAR(120),
  ADD COLUMN IF NOT EXISTS device_type VARCHAR(32),
  ADD COLUMN IF NOT EXISTS approx_country VARCHAR(64),
  ADD COLUMN IF NOT EXISTS approx_city VARCHAR(120),
  ADD COLUMN IF NOT EXISTS time_zone VARCHAR(120),
  ADD COLUMN IF NOT EXISTS browser_language VARCHAR(32),
  ADD COLUMN IF NOT EXISTS active_time_seconds INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS resume_downloaded BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS theme_used VARCHAR(24),
  ADD COLUMN IF NOT EXISTS telemetry_consent BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS consent_updated_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_visitors_theme_used
  ON visitors (theme_used);

CREATE INDEX IF NOT EXISTS idx_visitors_approx_country
  ON visitors (approx_country);
