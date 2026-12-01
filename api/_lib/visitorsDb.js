import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

export const UUID_V4_OR_STANDARD_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const VALID_THEMES = new Set(["Windows 95", "macOS", "Both"]);
const MAX_ACTIVE_TIME_DELTA_SECONDS = 3600;

export function isValidVisitorId(value) {
  return typeof value === "string" && UUID_V4_OR_STANDARD_REGEX.test(value.trim());
}

export function normalizeVisitorId(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function sanitizeString(value, maxLen = 120) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLen);
}

export function normalizeThemeUsed(rawTheme) {
  if (typeof rawTheme !== "string") return null;
  const trimmed = rawTheme.trim().toLowerCase();
  if (trimmed === "win95" || trimmed === "windows 95" || trimmed === "windows95") {
    return "Windows 95";
  }
  if (trimmed === "macos" || trimmed === "mac" || trimmed === "apple macos") {
    return "macOS";
  }
  if (trimmed === "both") {
    return "Both";
  }
  return VALID_THEMES.has(rawTheme.trim()) ? rawTheme.trim() : null;
}

export function mergeThemeUsed(existingTheme, nextTheme) {
  const incoming = normalizeThemeUsed(nextTheme);
  const current = normalizeThemeUsed(existingTheme);
  if (!incoming) return current;
  if (!current) return incoming;
  if (current === "Both" || incoming === "Both") return "Both";
  if (current === incoming) return current;
  return "Both";
}

export function parseUserAgentMetadata(userAgent = "") {
  const ua = typeof userAgent === "string" ? userAgent : "";

  let browserName = "Unknown";
  let browserVersion = null;

  const browserMatchers = [
    ["Microsoft Edge", /Edg(?:e|A|iOS)?\/([\d.]+)/i],
    ["Opera", /(?:OPR|Opera)\/([\d.]+)/i],
    ["Samsung Internet", /SamsungBrowser\/([\d.]+)/i],
    ["Firefox", /(?:Firefox|FxiOS)\/([\d.]+)/i],
    ["Chrome", /(?:Chrome|CriOS)\/([\d.]+)/i],
    ["Safari", /Version\/([\d.]+).*Safari/i],
  ];

  for (const [name, regex] of browserMatchers) {
    const match = ua.match(regex);
    if (match) {
      browserName = name;
      browserVersion = sanitizeString(match[1], 64);
      break;
    }
  }

  let operatingSystem = "Unknown";
  if (/Windows NT 10\.0|Windows 11|Windows 10/i.test(ua)) {
    operatingSystem = "Windows 10/11";
  } else if (/Windows NT 6\.3/i.test(ua)) {
    operatingSystem = "Windows 8.1";
  } else if (/Windows NT 6\.1/i.test(ua)) {
    operatingSystem = "Windows 7";
  } else if (/Windows/i.test(ua)) {
    operatingSystem = "Windows";
  } else if (/(iPhone|iPad|iPod).*OS ([\d_]+)/i.test(ua)) {
    const match = ua.match(/OS ([\d_]+)/i);
    operatingSystem = match ? `iOS ${match[1].replace(/_/g, ".")}` : "iOS";
  } else if (/Android ([\d.]+)/i.test(ua)) {
    const match = ua.match(/Android ([\d.]+)/i);
    operatingSystem = match ? `Android ${match[1]}` : "Android";
  } else if (/Mac OS X ([\d_]+)/i.test(ua)) {
    const match = ua.match(/Mac OS X ([\d_]+)/i);
    operatingSystem = match ? `macOS ${match[1].replace(/_/g, ".")}` : "macOS";
  } else if (/CrOS/i.test(ua)) {
    operatingSystem = "ChromeOS";
  } else if (/Linux/i.test(ua)) {
    operatingSystem = "Linux";
  }

  let deviceType = "Desktop";
  if (/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua)) {
    deviceType = "Tablet";
  } else if (/Mobi|iPhone|iPod|Android.*Mobile|Windows Phone/i.test(ua)) {
    deviceType = "Mobile";
  }

  return {
    browserName: sanitizeString(browserName, 120),
    browserVersion,
    operatingSystem: sanitizeString(operatingSystem, 120),
    deviceType: sanitizeString(deviceType, 32),
  };
}

function decodeHeaderValue(rawValue) {
  if (typeof rawValue !== "string" || !rawValue.trim()) return null;
  try {
    return decodeURIComponent(rawValue.replace(/\+/g, " ")).trim();
  } catch {
    return rawValue.trim();
  }
}

function getHeader(headers, name) {
  if (!headers) return null;
  if (typeof headers.get === "function") {
    return headers.get(name);
  }
  const lowerName = name.toLowerCase();
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === lowerName) {
      return Array.isArray(v) ? v[0] : v;
    }
  }
  return null;
}

// Reads ONLY coarse region headers and browser Accept-Language / User-Agent.
// Never reads or stores raw IP addresses or exact GPS coordinates.
export function extractSafeRequestMetadata(headers, clientPayload = {}) {
  const userAgent = getHeader(headers, "user-agent") || "";
  const parsedUa = parseUserAgentMetadata(userAgent);

  const approxCountry = sanitizeString(
    decodeHeaderValue(
      getHeader(headers, "x-vercel-ip-country") ||
        getHeader(headers, "cf-ipcountry"),
    ),
    64,
  );

  const approxCity = sanitizeString(
    decodeHeaderValue(getHeader(headers, "x-vercel-ip-city")),
    120,
  );

  const headerTimezone = sanitizeString(
    decodeHeaderValue(getHeader(headers, "x-vercel-ip-timezone")),
    120,
  );

  const acceptLanguageRaw = getHeader(headers, "accept-language");
  const headerLanguage = sanitizeString(
    acceptLanguageRaw ? acceptLanguageRaw.split(",")[0]?.split(";")[0] : null,
    32,
  );

  const timeZone =
    sanitizeString(clientPayload.timeZone, 120) || headerTimezone || null;
  const browserLanguage =
    sanitizeString(clientPayload.browserLanguage, 32) || headerLanguage || null;

  const activeTimeDelta = Number.isFinite(Number(clientPayload.activeTimeDeltaSeconds))
    ? Math.min(
        MAX_ACTIVE_TIME_DELTA_SECONDS,
        Math.max(0, Math.floor(Number(clientPayload.activeTimeDeltaSeconds))),
      )
    : 0;

  return {
    browserName: parsedUa.browserName,
    browserVersion: parsedUa.browserVersion,
    operatingSystem: parsedUa.operatingSystem,
    deviceType: parsedUa.deviceType,
    approxCountry,
    approxCity,
    timeZone,
    browserLanguage,
    activeTimeDeltaSeconds: activeTimeDelta,
    resumeDownloaded: Boolean(clientPayload.resumeDownloaded),
    themeUsed: normalizeThemeUsed(clientPayload.themeUsed),
    isRevisitSession: Boolean(clientPayload.isNewSession),
  };
}

let cachedSqlClient = null;
let cachedDatabaseUrl = "";
let schemaReadyPromise = null;

function getNeonClient() {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error("DATABASE_URL environment variable is not configured.");
  }

  if (!cachedSqlClient || cachedDatabaseUrl !== databaseUrl) {
    cachedDatabaseUrl = databaseUrl;
    cachedSqlClient = neon(databaseUrl);
    schemaReadyPromise = null;
  }

  return cachedSqlClient;
}

async function ensureVisitorsTable(sql) {
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS visitors (
          visitor_id UUID PRIMARY KEY,
          first_visit_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          last_visit_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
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
          ADD COLUMN IF NOT EXISTS consent_updated_at TIMESTAMPTZ
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_visitors_last_visit_at
        ON visitors (last_visit_at DESC)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_visitors_theme_used
        ON visitors (theme_used)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_visitors_approx_country
        ON visitors (approx_country)
      `;
    })().catch((error) => {
      schemaReadyPromise = null;
      throw error;
    });
  }

  return schemaReadyPromise;
}

export async function registerVisitorPostgres(
  visitorId,
  { isNewSession = false } = {},
) {
  const normalizedId = normalizeVisitorId(visitorId);
  if (!isValidVisitorId(normalizedId)) {
    throw new Error("Invalid visitor_id UUID.");
  }

  const sql = getNeonClient();
  await ensureVisitorsTable(sql);

  const rows = await sql`
    WITH upserted AS (
      INSERT INTO visitors (visitor_id, first_visit_at, last_visit_at)
      VALUES (${normalizedId}::uuid, NOW(), NOW())
      ON CONFLICT (visitor_id)
      DO UPDATE SET
        last_visit_at = NOW(),
        revisit_count = CASE
          WHEN visitors.telemetry_consent IS TRUE AND ${Boolean(isNewSession)} IS TRUE
            THEN visitors.revisit_count + 1
          ELSE visitors.revisit_count
        END
      RETURNING (xmax = 0) AS inserted, telemetry_consent
    ),
    total AS (
      SELECT COUNT(*)::int AS count FROM visitors
    )
    SELECT
      total.count AS count,
      COALESCE((SELECT inserted FROM upserted), FALSE) AS is_new_visitor,
      COALESCE((SELECT telemetry_consent FROM upserted), FALSE) AS telemetry_consent
    FROM total
  `;

  const row = rows[0] ?? {
    count: 0,
    is_new_visitor: false,
    telemetry_consent: false,
  };
  return {
    count: Number(row.count) || 0,
    isNewVisitor: Boolean(row.is_new_visitor),
    telemetryConsent: Boolean(row.telemetry_consent),
  };
}

export async function getVisitorCountPostgres() {
  const sql = getNeonClient();
  await ensureVisitorsTable(sql);

  const rows = await sql`SELECT COUNT(*)::int AS count FROM visitors`;
  return {
    count: Number(rows[0]?.count) || 0,
  };
}

export async function updateVisitorTelemetryPostgres(visitorId, consent, metadata) {
  const normalizedId = normalizeVisitorId(visitorId);
  if (!isValidVisitorId(normalizedId)) {
    throw new Error("Invalid visitor_id UUID.");
  }

  const sql = getNeonClient();
  await ensureVisitorsTable(sql);

  if (!consent) {
    // Opt-out clears extended telemetry while preserving the single UUID counter record.
    await sql`
      INSERT INTO visitors (visitor_id, first_visit_at, last_visit_at, telemetry_consent, consent_updated_at)
      VALUES (${normalizedId}::uuid, NOW(), NOW(), FALSE, NOW())
      ON CONFLICT (visitor_id)
      DO UPDATE SET
        last_visit_at = NOW(),
        telemetry_consent = FALSE,
        consent_updated_at = NOW(),
        revisit_count = 0,
        browser_name = NULL,
        browser_version = NULL,
        operating_system = NULL,
        device_type = NULL,
        approx_country = NULL,
        approx_city = NULL,
        time_zone = NULL,
        browser_language = NULL,
        active_time_seconds = 0,
        resume_downloaded = FALSE,
        theme_used = NULL
    `;
    return { ok: true, telemetryConsent: false };
  }

  const rows = await sql`
    INSERT INTO visitors (
      visitor_id,
      first_visit_at,
      last_visit_at,
      revisit_count,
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
      theme_used,
      telemetry_consent,
      consent_updated_at
    )
    VALUES (
      ${normalizedId}::uuid,
      NOW(),
      NOW(),
      0,
      ${metadata.browserName},
      ${metadata.browserVersion},
      ${metadata.operatingSystem},
      ${metadata.deviceType},
      ${metadata.approxCountry},
      ${metadata.approxCity},
      ${metadata.timeZone},
      ${metadata.browserLanguage},
      ${metadata.activeTimeDeltaSeconds},
      ${metadata.resumeDownloaded},
      ${metadata.themeUsed},
      TRUE,
      NOW()
    )
    ON CONFLICT (visitor_id)
    DO UPDATE SET
      last_visit_at = NOW(),
      telemetry_consent = TRUE,
      consent_updated_at = COALESCE(visitors.consent_updated_at, NOW()),
      revisit_count = CASE
        WHEN visitors.telemetry_consent IS TRUE AND ${Boolean(metadata.isRevisitSession)} IS TRUE
          THEN visitors.revisit_count + 1
        ELSE visitors.revisit_count
      END,
      browser_name = COALESCE(EXCLUDED.browser_name, visitors.browser_name),
      browser_version = COALESCE(EXCLUDED.browser_version, visitors.browser_version),
      operating_system = COALESCE(EXCLUDED.operating_system, visitors.operating_system),
      device_type = COALESCE(EXCLUDED.device_type, visitors.device_type),
      approx_country = COALESCE(EXCLUDED.approx_country, visitors.approx_country),
      approx_city = COALESCE(EXCLUDED.approx_city, visitors.approx_city),
      time_zone = COALESCE(EXCLUDED.time_zone, visitors.time_zone),
      browser_language = COALESCE(EXCLUDED.browser_language, visitors.browser_language),
      active_time_seconds = visitors.active_time_seconds + EXCLUDED.active_time_seconds,
      resume_downloaded = visitors.resume_downloaded OR EXCLUDED.resume_downloaded,
      theme_used = CASE
        WHEN visitors.theme_used IS NULL THEN EXCLUDED.theme_used
        WHEN EXCLUDED.theme_used IS NULL THEN visitors.theme_used
        WHEN visitors.theme_used = EXCLUDED.theme_used THEN visitors.theme_used
        ELSE 'Both'
      END
    RETURNING
      revisit_count,
      active_time_seconds,
      resume_downloaded,
      theme_used,
      telemetry_consent
  `;

  const row = rows[0] ?? {};
  return {
    ok: true,
    telemetryConsent: Boolean(row.telemetry_consent ?? true),
    revisitCount: Number(row.revisit_count) || 0,
    activeTimeSeconds: Number(row.active_time_seconds) || 0,
    resumeDownloaded: Boolean(row.resume_downloaded),
    themeUsed: row.theme_used || null,
  };
}

// ---------------------------------------------------------------------------
// Local development / offline test disk store (used strictly by Vite local
// middleware ONLY when process.env.DATABASE_URL is not set; production API
// routes strictly require Neon PostgreSQL).
// ---------------------------------------------------------------------------

let localWriteMutex = Promise.resolve();

function getDefaultLocalStorePath() {
  return path.resolve(process.cwd(), ".local-db", "visitors.json");
}

function readLocalStore(filePath) {
  try {
    if (!fs.existsSync(filePath)) {
      return {};
    }
    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch (error) {
    console.error("[visitorsDb] Failed to read local dev store:", error);
    return {};
  }
}

function writeLocalStoreAtomic(filePath, records) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tempPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(records, null, 2), "utf8");
  fs.renameSync(tempPath, filePath);
}

export function registerVisitorLocal(
  visitorId,
  { isNewSession = false } = {},
  filePath = getDefaultLocalStorePath(),
) {
  const normalizedId = normalizeVisitorId(visitorId);
  if (!isValidVisitorId(normalizedId)) {
    return Promise.reject(new Error("Invalid visitor_id UUID."));
  }

  const nextOp = localWriteMutex.then(() => {
    const records = readLocalStore(filePath);
    const nowIso = new Date().toISOString();
    const existing = records[normalizedId];
    const isNewVisitor = !existing;

    if (existing) {
      const consented = Boolean(existing.telemetry_consent);
      records[normalizedId] = {
        ...existing,
        visitor_id: normalizedId,
        first_visit_at: existing.first_visit_at || nowIso,
        last_visit_at: nowIso,
        revisit_count:
          consented && isNewSession
            ? (Number(existing.revisit_count) || 0) + 1
            : Number(existing.revisit_count) || 0,
      };
    } else {
      records[normalizedId] = {
        visitor_id: normalizedId,
        first_visit_at: nowIso,
        last_visit_at: nowIso,
        revisit_count: 0,
        telemetry_consent: false,
        active_time_seconds: 0,
        resume_downloaded: false,
      };
    }

    writeLocalStoreAtomic(filePath, records);

    return {
      count: Object.keys(records).length,
      isNewVisitor,
      telemetryConsent: Boolean(records[normalizedId].telemetry_consent),
    };
  });

  localWriteMutex = nextOp.catch(() => {});
  return nextOp;
}

export function getVisitorCountLocal(filePath = getDefaultLocalStorePath()) {
  const nextOp = localWriteMutex.then(() => {
    const records = readLocalStore(filePath);
    return {
      count: Object.keys(records).length,
    };
  });

  localWriteMutex = nextOp.catch(() => {});
  return nextOp;
}

export function updateVisitorTelemetryLocal(
  visitorId,
  consent,
  metadata,
  filePath = getDefaultLocalStorePath(),
) {
  const normalizedId = normalizeVisitorId(visitorId);
  if (!isValidVisitorId(normalizedId)) {
    return Promise.reject(new Error("Invalid visitor_id UUID."));
  }

  const nextOp = localWriteMutex.then(() => {
    const records = readLocalStore(filePath);
    const nowIso = new Date().toISOString();
    const existing = records[normalizedId] || {
      visitor_id: normalizedId,
      first_visit_at: nowIso,
      last_visit_at: nowIso,
    };

    if (!consent) {
      records[normalizedId] = {
        visitor_id: normalizedId,
        first_visit_at: existing.first_visit_at || nowIso,
        last_visit_at: nowIso,
        telemetry_consent: false,
        consent_updated_at: nowIso,
        revisit_count: 0,
        browser_name: null,
        browser_version: null,
        operating_system: null,
        device_type: null,
        approx_country: null,
        approx_city: null,
        time_zone: null,
        browser_language: null,
        active_time_seconds: 0,
        resume_downloaded: false,
        theme_used: null,
      };
      writeLocalStoreAtomic(filePath, records);
      return { ok: true, telemetryConsent: false };
    }

    const wasConsented = Boolean(existing.telemetry_consent);
    records[normalizedId] = {
      visitor_id: normalizedId,
      first_visit_at: existing.first_visit_at || nowIso,
      last_visit_at: nowIso,
      revisit_count:
        wasConsented && metadata.isRevisitSession
          ? (Number(existing.revisit_count) || 0) + 1
          : Number(existing.revisit_count) || 0,
      browser_name: metadata.browserName ?? existing.browser_name ?? null,
      browser_version: metadata.browserVersion ?? existing.browser_version ?? null,
      operating_system:
        metadata.operatingSystem ?? existing.operating_system ?? null,
      device_type: metadata.deviceType ?? existing.device_type ?? null,
      approx_country: metadata.approxCountry ?? existing.approx_country ?? null,
      approx_city: metadata.approxCity ?? existing.approx_city ?? null,
      time_zone: metadata.timeZone ?? existing.time_zone ?? null,
      browser_language:
        metadata.browserLanguage ?? existing.browser_language ?? null,
      active_time_seconds:
        (Number(existing.active_time_seconds) || 0) +
        (Number(metadata.activeTimeDeltaSeconds) || 0),
      resume_downloaded:
        Boolean(existing.resume_downloaded) || Boolean(metadata.resumeDownloaded),
      theme_used: mergeThemeUsed(existing.theme_used, metadata.themeUsed),
      telemetry_consent: true,
      consent_updated_at: existing.consent_updated_at || nowIso,
    };

    writeLocalStoreAtomic(filePath, records);
    const updated = records[normalizedId];
    return {
      ok: true,
      telemetryConsent: true,
      revisitCount: updated.revisit_count,
      activeTimeSeconds: updated.active_time_seconds,
      resumeDownloaded: updated.resume_downloaded,
      themeUsed: updated.theme_used,
    };
  });

  localWriteMutex = nextOp.catch(() => {});
  return nextOp;
}
