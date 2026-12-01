export const NEWS_BACKEND_URL =
  import.meta.env.VITE_NEWS_API_URL || "";

export const SPOTIFY_STATS_API_URL =
  import.meta.env.VITE_SPOTIFY_STATS_API_URL || "";

export const SPOTIFY_PING_API_URL =
  import.meta.env.VITE_SPOTIFY_PING_API_URL || "";

export const CHAT_BACKEND_URL =
  import.meta.env.VITE_CHAT_BACKEND_URL || "";

export const CHAT_MESSAGES_ENDPOINT = CHAT_BACKEND_URL
  ? `${CHAT_BACKEND_URL}/chat/getchat/`
  : "";

export const CHAT_SESSION_ENDPOINT = CHAT_BACKEND_URL
  ? `${CHAT_BACKEND_URL}/chat/session`
  : "";

export const CHAT_WEBSOCKET_URL = CHAT_BACKEND_URL
  ? CHAT_BACKEND_URL.replace(/^http/i, "ws")
  : "";

export const EMAILJS_CONFIG = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID || "",
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID || "",
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "",
};

const RAW_GAME_ASSETS_BASE_URL = (
  import.meta.env.VITE_R2_ASSETS_URL ||
  import.meta.env.VITE_ROM_PROXY_URL ||
  ""
).replace(/\/+$/, "");

// Use local public/ assets during local development, and Cloudflare R2 in production builds.
export const GAME_ASSETS_BASE_URL =
  import.meta.env.DEV && import.meta.env.VITE_USE_R2_IN_DEV !== "true"
    ? ""
    : RAW_GAME_ASSETS_BASE_URL;

export const ROM_PROXY_BASE_URL = GAME_ASSETS_BASE_URL;
