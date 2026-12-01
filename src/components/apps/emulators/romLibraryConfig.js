import { ROM_PROXY_BASE_URL } from "../../../config/backend";

const LEGAL_NOTICE = "Load your own legally owned ROMs locally in the browser.";
const UPLOAD_NOTICE = "You can upload and run your own ROM files directly from your device.";
const PROXY_NOTICE = ROM_PROXY_BASE_URL
  ? "This library streams ROMs through the configured ROM proxy."
  : "Optional ROM proxy is not configured (set VITE_ROM_PROXY_BASE_URL to enable external streaming).";

const SYSTEM_CONFIG = {
  n64: {
    label: "Nintendo 64",
    badge: "N64",
    legalNotice: LEGAL_NOTICE,
    uploadNotice: UPLOAD_NOTICE,
    supportsUpload: true,
    uploadAccept: ".z64,.n64,.v64,.zip",
    uploadHelpText: "Accepted files: .z64, .n64, .v64, and .zip",
    emptyStateText: "No bundled Nintendo 64 ROMs were found in /public/roms/n64/.",
  },
  ps1: {
    label: "PlayStation 1",
    badge: "PS1",
    legalNotice: LEGAL_NOTICE,
    uploadNotice: PROXY_NOTICE,
    biosUrl: ROM_PROXY_BASE_URL ? `${ROM_PROXY_BASE_URL}/bios/scph5501.bin` : "",
    supportsUpload: true,
    uploadAccept: ".bin,.cue,.iso,.chd,.pbp,.zip",
    uploadHelpText:
      "You can upload your own PlayStation 1 image files locally, or configure VITE_ROM_PROXY_BASE_URL for external proxy streaming.",
    emptyStateText: "No bundled PlayStation 1 ROMs in this build. Upload a ROM or configure VITE_ROM_PROXY_BASE_URL.",
  },
  "3ds": {
    label: "Nintendo 3DS",
    badge: "3DS",
    legalNotice: LEGAL_NOTICE,
    uploadNotice: PROXY_NOTICE,
    launchSupport: "unavailable",
    unavailableTitle: "Nintendo 3DS runtime unavailable",
    unavailableMessage:
      "The ROM library and Worker-backed proxy manifest are wired correctly, but EmulatorJS does not currently provide a usable Nintendo 3DS Citra core for the browser build.",
    supportsUpload: false,
    uploadAccept: "",
    uploadHelpText:
      "Add Worker proxy URLs to /public/roms/3ds/manifest.json. Local browser uploads are disabled for Nintendo 3DS.",
    emptyStateText: "No Nintendo 3DS proxy entries were found in /public/roms/3ds/manifest.json.",
  },
  gba: {
    label: "Game Boy Advance",
    badge: "GBA",
    legalNotice: LEGAL_NOTICE,
    uploadNotice: UPLOAD_NOTICE,
    launchSupport: "supported",
    biosUrl: "",
    supportsUpload: true,
    uploadAccept: ".gba,.zip",
    uploadHelpText: "Accepted files: .gba and .zip",
    emptyStateText: "No bundled Game Boy Advance ROMs were found in /public/roms/gba/.",
  },
  nes: {
    label: "Nintendo Entertainment System",
    badge: "NES",
    legalNotice: LEGAL_NOTICE,
    uploadNotice: UPLOAD_NOTICE,
    supportsUpload: true,
    uploadAccept: ".nes,.zip",
    uploadHelpText: "Accepted files: .nes and .zip",
    emptyStateText: "No bundled Nintendo Entertainment System ROMs were found in /public/roms/nes/.",
  },
};

export const getSystemConfig = (system) =>
  SYSTEM_CONFIG[system] || {
    label: system?.toUpperCase?.() || "ROM Library",
    badge: system?.toUpperCase?.() || "ROM",
    legalNotice: LEGAL_NOTICE,
    uploadNotice: UPLOAD_NOTICE,
    launchSupport: "supported",
    unavailableTitle: "Emulator unavailable",
    unavailableMessage: "This emulator is not available in the current build.",
    biosUrl: "",
    supportsUpload: true,
    uploadAccept: "",
    uploadHelpText: "You can upload and run your own ROMs from this browser.",
    emptyStateText: `No bundled ROMs were found in /public/roms/${system}/.`,
  };

export default SYSTEM_CONFIG;
