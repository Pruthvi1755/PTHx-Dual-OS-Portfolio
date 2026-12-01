import { GAME_ASSETS_BASE_URL } from "../../../config/backend";

const trimLeadingSlash = (value = "") => value.replace(/^\/+/, "");

const ensureTrailingSlash = (value = "") =>
  value.endsWith("/") ? value : `${value}/`;

const R2_ASSET_PREFIXES = ["roms/", "games/", "bios/"];

export const isExternalGameAssetPath = (relativePath = "") => {
  const clean = trimLeadingSlash(relativePath);
  return R2_ASSET_PREFIXES.some((prefix) => clean.startsWith(prefix));
};

export const resolvePublicUrl = (relativePath = "") => {
  if (!relativePath) return "";

  // Do not rewrite absolute or data/blob URLs.
  if (/^(?:[a-z]+:)?\/\//i.test(relativePath)) return relativePath;
  if (/^(?:data|blob):/i.test(relativePath)) return relativePath;

  const target = trimLeadingSlash(relativePath);

  if (GAME_ASSETS_BASE_URL && isExternalGameAssetPath(target)) {
    return `${ensureTrailingSlash(GAME_ASSETS_BASE_URL)}${target}`;
  }

  const base = import.meta.env.BASE_URL || "/";

  // If the base is relative (e.g., "./"), we need to resolve it against the current window origin
  // to prevent relative path breakage when moving between directory levels (like in an iframe).
  if (base === "./") {
    return new URL(target, window.location.origin).pathname;
  }

  const cleanBase = ensureTrailingSlash(base);
  return `${cleanBase}${target}`;
};

export default resolvePublicUrl;
