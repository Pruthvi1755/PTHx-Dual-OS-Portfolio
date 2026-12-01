-- ============================================================================
-- PTHx Dual-OS Portfolio — Neon PostgreSQL Visitor Analytics Queries
-- Table: visitors (one persistent row per recognized visitor_id UUID)
-- Privacy: Raw IP addresses and GPS coordinates are never collected/stored.
-- ============================================================================

-- 1. Overview KPI summary (total visitors, opted-in profiles, resume downloads, avg active time)
SELECT
  COUNT(*)::int AS total_unique_visitors,
  COUNT(*) FILTER (WHERE telemetry_consent IS TRUE)::int AS opted_in_visitors,
  COALESCE(SUM(revisit_count), 0)::int AS total_consented_revisits,
  COUNT(*) FILTER (WHERE resume_downloaded IS TRUE)::int AS resume_download_visitors,
  ROUND(
    AVG(active_time_seconds) FILTER (WHERE telemetry_consent IS TRUE),
    1
  ) AS avg_active_time_seconds
FROM visitors;

-- 2. Recent visitor profiles (most recent activity first)
SELECT
  visitor_id,
  first_visit_at,
  last_visit_at,
  revisit_count,
  theme_used,
  browser_name,
  browser_version,
  operating_system,
  device_type,
  approx_country,
  approx_city,
  time_zone,
  browser_language,
  active_time_seconds,
  resume_downloaded,
  telemetry_consent,
  consent_updated_at
FROM visitors
ORDER BY last_visit_at DESC
LIMIT 100;

-- 3. Theme usage distribution (Windows 95 vs macOS vs Both)
SELECT
  COALESCE(theme_used, 'Unrecorded') AS theme_used,
  COUNT(*)::int AS visitors,
  ROUND(AVG(active_time_seconds), 1) AS avg_active_seconds
FROM visitors
WHERE telemetry_consent IS TRUE
GROUP BY COALESCE(theme_used, 'Unrecorded')
ORDER BY visitors DESC;

-- 4. Browser and version breakdown
SELECT
  COALESCE(browser_name, 'Unknown') AS browser_name,
  COALESCE(browser_version, 'Unknown') AS browser_version,
  COUNT(*)::int AS visitors
FROM visitors
WHERE telemetry_consent IS TRUE
GROUP BY 1, 2
ORDER BY visitors DESC;

-- 5. Operating system and device type breakdown
SELECT
  COALESCE(operating_system, 'Unknown') AS operating_system,
  COALESCE(device_type, 'Unknown') AS device_type,
  COUNT(*)::int AS visitors
FROM visitors
WHERE telemetry_consent IS TRUE
GROUP BY 1, 2
ORDER BY visitors DESC;

-- 6. Approximate geographic breakdown (derived strictly from server request headers)
SELECT
  COALESCE(approx_country, 'Unknown') AS approx_country,
  COALESCE(approx_city, 'Unknown') AS approx_city,
  COALESCE(time_zone, 'Unknown') AS time_zone,
  COUNT(*)::int AS visitors
FROM visitors
WHERE telemetry_consent IS TRUE
GROUP BY 1, 2, 3
ORDER BY visitors DESC;

-- 7. Returning visitors ranked by revisit count and cumulative active time
SELECT
  visitor_id,
  revisit_count,
  active_time_seconds,
  theme_used,
  resume_downloaded,
  first_visit_at,
  last_visit_at
FROM visitors
WHERE telemetry_consent IS TRUE
ORDER BY revisit_count DESC, active_time_seconds DESC
LIMIT 50;

-- 8. Resume download conversion rate among consented visitors
SELECT
  COUNT(*) FILTER (WHERE telemetry_consent IS TRUE)::int AS consented_visitors,
  COUNT(*) FILTER (WHERE telemetry_consent IS TRUE AND resume_downloaded IS TRUE)::int AS downloaded_resume,
  ROUND(
    100.0 * COUNT(*) FILTER (WHERE telemetry_consent IS TRUE AND resume_downloaded IS TRUE)
    / NULLIF(COUNT(*) FILTER (WHERE telemetry_consent IS TRUE), 0),
    2
  ) AS conversion_percent
FROM visitors;

-- 9. Browser language preferences
SELECT
  COALESCE(browser_language, 'Unknown') AS browser_language,
  COUNT(*)::int AS visitors
FROM visitors
WHERE telemetry_consent IS TRUE
GROUP BY 1
ORDER BY visitors DESC;
