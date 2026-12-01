import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import {
  extractSafeRequestMetadata,
  getVisitorCountLocal,
  getVisitorCountPostgres,
  isValidVisitorId,
  normalizeVisitorId,
  registerVisitorLocal,
  registerVisitorPostgres,
  updateVisitorTelemetryLocal,
  updateVisitorTelemetryPostgres,
} from "./api/_lib/visitorsDb.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, "public");

const blockedArchiveExtensions = new Set([
  ".3ds",
  ".cia",
  ".zip",
  ".7z",
  ".bin",
  ".cue",
  ".iso",
  ".img",
  ".pbp",
  ".chd",
  ".crdownload",
]);

const isProxyHostedRomPath = (normalizedRelativePath) =>
  normalizedRelativePath.startsWith("roms/3ds/") ||
  normalizedRelativePath.startsWith("roms/ps1/");

const shouldCopyPublicAsset = (sourcePath) => {
  const relativePath = path.relative(publicDir, sourcePath);
  if (!relativePath || relativePath.startsWith("..")) {
    return true;
  }

  const normalizedRelativePath = relativePath.split(path.sep).join("/");
  const stats = fs.statSync(sourcePath);

  if (stats.isDirectory()) {
    return true;
  }

  if (!isProxyHostedRomPath(normalizedRelativePath)) {
    return true;
  }

  return !blockedArchiveExtensions.has(path.extname(sourcePath).toLowerCase());
};

const filteredPublicCopyPlugin = () => ({
  name: "filtered-public-copy",
  closeBundle() {
    const outDir = path.resolve(__dirname, "dist");

    fs.cpSync(publicDir, outDir, {
      recursive: true,
      filter: shouldCopyPublicAsset,
    });
  },
});

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader(
    "Cache-Control",
    "no-store, no-cache, must-revalidate, proxy-revalidate",
  );
  res.setHeader("Pragma", "no-cache");
  res.end(JSON.stringify(payload));
}

function readRequestJson(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 16384) {
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function createVisitorsMiddleware() {
  return async (req, res, next) => {
    const rawUrl = req.url?.split("?")[0] || "";
    if (
      rawUrl !== "/api/visitors/register" &&
      rawUrl !== "/api/visitors/count" &&
      rawUrl !== "/api/visitors/telemetry"
    ) {
      next();
      return;
    }

    const usePostgres = Boolean(process.env.DATABASE_URL?.trim());

    try {
      if (rawUrl === "/api/visitors/count") {
        if (req.method !== "GET") {
          sendJson(res, 405, { error: "Method not allowed." });
          return;
        }
        const data = usePostgres
          ? await getVisitorCountPostgres()
          : await getVisitorCountLocal();
        sendJson(res, 200, { count: data.count });
        return;
      }

      if (rawUrl === "/api/visitors/register") {
        if (req.method !== "POST") {
          sendJson(res, 405, { error: "Method not allowed." });
          return;
        }

        let body;
        try {
          body = await readRequestJson(req);
        } catch (err) {
          sendJson(res, 400, { error: err.message || "Invalid JSON payload." });
          return;
        }

        const rawVisitorId = body?.visitorId ?? body?.visitor_id ?? "";
        const visitorId = normalizeVisitorId(rawVisitorId);
        if (!isValidVisitorId(visitorId)) {
          sendJson(res, 400, { error: "A valid UUID visitorId is required." });
          return;
        }

        const data = usePostgres
          ? await registerVisitorPostgres(visitorId, {
              isNewSession: Boolean(body?.isNewSession),
            })
          : await registerVisitorLocal(visitorId, {
              isNewSession: Boolean(body?.isNewSession),
            });
        sendJson(res, 200, {
          count: data.count,
          isNewVisitor: data.isNewVisitor,
          telemetryConsent: data.telemetryConsent,
        });
        return;
      }

      if (rawUrl === "/api/visitors/telemetry") {
        if (req.method !== "POST") {
          sendJson(res, 405, { error: "Method not allowed." });
          return;
        }

        let body;
        try {
          body = await readRequestJson(req);
        } catch (err) {
          sendJson(res, 400, { error: err.message || "Invalid JSON payload." });
          return;
        }

        const rawVisitorId = body?.visitorId ?? body?.visitor_id ?? "";
        const visitorId = normalizeVisitorId(rawVisitorId);
        if (!isValidVisitorId(visitorId)) {
          sendJson(res, 400, { error: "A valid UUID visitorId is required." });
          return;
        }

        if (typeof body?.consent !== "boolean") {
          sendJson(res, 400, {
            error: "Explicit boolean consent flag is required.",
          });
          return;
        }

        const safeMetadata = extractSafeRequestMetadata(req.headers, body);
        const result = usePostgres
          ? await updateVisitorTelemetryPostgres(
              visitorId,
              body.consent,
              safeMetadata,
            )
          : await updateVisitorTelemetryLocal(
              visitorId,
              body.consent,
              safeMetadata,
            );
        sendJson(res, 200, result);
      }
    } catch (error) {
      console.error("[vite visitors middleware] Request failed:", error);
      sendJson(res, 500, { error: "Visitor tracking operation failed." });
    }
  };
}

const localVisitorsApiPlugin = () => ({
  name: "local-visitors-api",
  configureServer(server) {
    const env = loadEnv(server.config.mode, process.cwd(), "");
    if (!process.env.DATABASE_URL && env.DATABASE_URL) {
      process.env.DATABASE_URL = env.DATABASE_URL;
    }
    server.middlewares.use(createVisitorsMiddleware());
  },
  configurePreviewServer(server) {
    const env = loadEnv("production", process.cwd(), "");
    if (!process.env.DATABASE_URL && env.DATABASE_URL) {
      process.env.DATABASE_URL = env.DATABASE_URL;
    }
    server.middlewares.use(createVisitorsMiddleware());
  },
});

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), filteredPublicCopyPlugin(), localVisitorsApiPlugin()],
  resolve: {
    alias: {
      "@macos": path.resolve(__dirname, "src/macos"),
    },
  },
  // Root base ensures direct navigation to /windows95 and /macos resolves assets reliably.
  base: "/",
  build: {
    copyPublicDir: false,
    sourcemap: false,
  },
  define: {
    global: "globalThis",
  },
});
