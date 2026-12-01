import { getVisitorCountPostgres } from "../_lib/visitorsDb.js";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  "Pragma": "no-cache",
  "Expires": "0",
};

export async function GET() {
  try {
    if (!process.env.DATABASE_URL?.trim()) {
      console.error("[api/visitors/count] DATABASE_URL is not configured.");
      return Response.json(
        { error: "Database is not configured." },
        { status: 503, headers: NO_STORE_HEADERS },
      );
    }

    const result = await getVisitorCountPostgres();
    return Response.json(
      { count: result.count },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    console.error("[api/visitors/count] Failed to fetch visitor count:", error);
    return Response.json(
      { error: "Failed to fetch visitor count." },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}
