import {
  extractSafeRequestMetadata,
  isValidVisitorId,
  normalizeVisitorId,
  updateVisitorTelemetryPostgres,
} from "../_lib/visitorsDb.js";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  "Pragma": "no-cache",
  "Expires": "0",
};

export async function POST(request) {
  try {
    if (!process.env.DATABASE_URL?.trim()) {
      console.error("[api/visitors/telemetry] DATABASE_URL is not configured.");
      return Response.json(
        { error: "Database is not configured." },
        { status: 503, headers: NO_STORE_HEADERS },
      );
    }

    let body = null;
    try {
      body = await request.json();
    } catch {
      return Response.json(
        { error: "Invalid JSON payload." },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    const rawVisitorId = body?.visitorId ?? body?.visitor_id ?? "";
    const visitorId = normalizeVisitorId(rawVisitorId);

    if (!isValidVisitorId(visitorId)) {
      return Response.json(
        { error: "A valid UUID visitorId is required." },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    if (typeof body?.consent !== "boolean") {
      return Response.json(
        { error: "Explicit boolean consent flag is required." },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    const safeMetadata = extractSafeRequestMetadata(request.headers, body);
    const result = await updateVisitorTelemetryPostgres(
      visitorId,
      body.consent,
      safeMetadata,
    );

    return Response.json(result, { status: 200, headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error("[api/visitors/telemetry] Failed to update visitor telemetry:", error);
    return Response.json(
      { error: "Failed to update visitor telemetry." },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}
