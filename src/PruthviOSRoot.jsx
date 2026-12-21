import React, { Suspense, lazy, useEffect, useState } from "react";
import { usePruthviOSStore } from "./pruthvios/osStore";
import { BootSequence } from "./pruthvios/BootSequence";
import { BootManager } from "./pruthvios/BootManager";
import {
  ShutdownSequence,
  PoweredOffScreen,
} from "./pruthvios/ShutdownAndPower";

const Win95Desktop = lazy(() => import("./App"));
const MacOSDesktop = lazy(() => import("./macos/App"));
const MobilePortfolioWebsite = lazy(() =>
  import("./shared/MobilePortfolioWebsite").then((m) => ({
    default: m.MobilePortfolioWebsite,
  })),
);
const ResumeWebPage = lazy(() =>
  import("./shared/ResumeWebPage").then((m) => ({
    default: m.ResumeWebPage,
  })),
);

function isResumePath(pathname) {
  return (pathname || "/").toLowerCase().replace(/\/+$/, "") === "/resume";
}

const MOBILE_PHONE_UA_REGEX =
  /Android.*Mobile|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i;

function detectMobilePhone() {
  if (typeof window === "undefined") return false;
  const narrowViewport = window.matchMedia("(max-width: 767px)").matches;
  const phoneUa =
    MOBILE_PHONE_UA_REGEX.test(window.navigator?.userAgent || "") &&
    window.innerWidth < 1024;
  return narrowViewport || phoneUa;
}

function DesktopChunkFallback({ os }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background:
          os === "web" ? "#0e633f" : os === "macos" ? "#09090b" : "#008080",
        color: "#ffffff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily:
          os === "macos" || os === "web"
            ? "-apple-system, BlinkMacSystemFont, sans-serif"
            : '"MS Sans Serif", sans-serif',
        fontSize: "14px",
      }}
    >
      {os === "web"
        ? "Loading Portfolio..."
        : `Loading ${os === "macos" ? "Apple macOS" : "Microsoft Windows 95"}...`}
    </div>
  );
}

const WIN95_FAVICON_DATA_URI =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgBAMAAACBVGfHAAAABGdBTUEAALGPC/xhBQAAACBjSFJNAAB6JgAAgIQAAPoAAACA6AAAdTAAAOpgAAA6mAAAF3CculE8AAAAIVBMVEUAAAAAAACAAAD/AAAA/wAAgAAAAIAAAP///wCAgAD///8Zy0fQAAAAAXRSTlMAQObYZgAAAAFiS0dECmjQ9FYAAAAHdElNRQfiBhoAOBwkIrLGAAAAmUlEQVQoz7XRMQ7CMAwFUFsevNoMnMMiV+gFkDiIp+YKXdk4LnYiqEEdwdt/SuKvFuCvg6oqX3kIziw6J0Eyip6aLlfNs4KY0AKWAaAoAm+guBDvWAGL2HYAMqKES+y4DYBGZlDWgtFhj3PX7V579ICt9ngBzx5ewCP2HYCdOWGNHY8B0Nn9o4fzYY88rbXH+HClRx3BH//AJ8kFIO93liGNAAAAJXRFWHRkYXRlOmNyZWF0ZQAyMDE4LTA2LTI2VDAwOjU2OjI4LTA0OjAwjfNqqgAAACV0RVh0ZGF0ZTptb2RpZnkAMjAxOC0wNi0yNlQwMDo1NjoyOC0wNDowMPyu0hYAAAAASUVORK5CYII=";

const MACOS_FAVICON_SVG = encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#18181b"/><g transform="translate(14 13) scale(1.5)"><path fill="#ffffff" d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.32c.68-.82 1.14-1.97 1.01-3.12-.98.04-2.17.65-2.87 1.47-.63.72-1.18 1.89-1.03 3.01 1.09.08 2.21-.55 2.89-1.36"/></g></svg>',
);
const MACOS_FAVICON_DATA_URI = `data:image/svg+xml;charset=utf-8,${MACOS_FAVICON_SVG}`;

let lastAppliedFaviconOS = null;

function updateBrowserFavicon(os) {
  if (typeof document === "undefined") return;
  if (lastAppliedFaviconOS === os && document.getElementById("pthx-favicon")) {
    return;
  }
  lastAppliedFaviconOS = os;

  const isMac = os === "macos";
  const href = isMac ? MACOS_FAVICON_DATA_URI : WIN95_FAVICON_DATA_URI;
  const type = isMac ? "image/svg+xml" : "image/png";

  // Remove stale static/cached icon links so deployed browsers update immediately on OS switch
  document
    .querySelectorAll('link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]')
    .forEach((el) => el.remove());

  const iconLink = document.createElement("link");
  iconLink.id = "pthx-favicon";
  iconLink.rel = "icon";
  iconLink.type = type;
  iconLink.href = href;
  document.head.appendChild(iconLink);

  const shortcutLink = document.createElement("link");
  shortcutLink.rel = "shortcut icon";
  shortcutLink.type = type;
  shortcutLink.href = href;
  document.head.appendChild(shortcutLink);

  const touchLink = document.createElement("link");
  touchLink.rel = "apple-touch-icon";
  touchLink.href = isMac ? "/favicon.svg" : "/icons/95icon.png";
  document.head.appendChild(touchLink);
}

export default function PruthviOSRoot() {
  const phase = usePruthviOSStore((s) => s.phase);
  const activeOS = usePruthviOSStore((s) => s.activeOS);
  const targetOS = usePruthviOSStore((s) => s.targetOS);
  const selectedLoginOS = usePruthviOSStore((s) => s.selectedLoginOS);
  const sessionEpoch = usePruthviOSStore((s) => s.sessionEpoch);
  const pendingQuickAction = usePruthviOSStore((s) => s.pendingQuickAction);
  const clearPendingQuickAction = usePruthviOSStore(
    (s) => s.clearPendingQuickAction,
  );
  const switchOS = usePruthviOSStore((s) => s.switchOS);
  const restartCurrentOS = usePruthviOSStore((s) => s.restartCurrentOS);
  const logOut = usePruthviOSStore((s) => s.logOut);
  const shutDownComputer = usePruthviOSStore((s) => s.shutDownComputer);
  const syncFromPopState = usePruthviOSStore((s) => s.syncFromPopState);
  const [isMobile, setIsMobile] = useState(detectMobilePhone);
  const [pathname, setPathname] = useState(() =>
    typeof window !== "undefined" ? window.location.pathname : "/",
  );

  const isResumeRoute = isResumePath(pathname);

  const navigateToPath = (nextPath) => {
    if (typeof window === "undefined") return;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, "", nextPath);
    }
    setIsMobile(detectMobilePhone());
    setPathname(nextPath);
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const updateMobile = () => setIsMobile(detectMobilePhone());
    updateMobile();
    media.addEventListener("change", updateMobile);
    window.addEventListener("resize", updateMobile);
    return () => {
      media.removeEventListener("change", updateMobile);
      window.removeEventListener("resize", updateMobile);
    };
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setIsMobile(detectMobilePhone());
      setPathname(window.location.pathname);
      syncFromPopState();
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [syncFromPopState]);

  useEffect(() => {
    const root = document.documentElement;
    if (isResumeRoute) {
      updateBrowserFavicon("macos");
      root.dataset.os = "resume";
      root.classList.remove("dark");
      delete root.dataset.theme;
      document.body.style.background = "";
      document.title = "Pruthvi T S | Resume";
      return;
    }

    if (isMobile) {
      updateBrowserFavicon("macos");
      root.dataset.os = "web";
      root.classList.remove("dark");
      delete root.dataset.theme;
      document.body.style.background = "";
      document.title = "Pruthvi T S | Software Developer Portfolio";
      return;
    }

    const displayOS =
      phase === "desktop"
        ? activeOS
        : phase === "login"
          ? selectedLoginOS
          : targetOS;
    updateBrowserFavicon(displayOS);

    if (phase === "desktop") {
      root.dataset.os = activeOS;
      document.title = "PTHx | Dual-OS Portfolio";
      if (activeOS === "win95") {
        root.classList.remove("dark");
        delete root.dataset.theme;
        // Clear any leftover shutdown background override on body
        document.body.style.background = "";
      }
    } else {
      root.dataset.os = "pruthvios";
      root.classList.remove("dark");
      delete root.dataset.theme;
      document.title = "PTHx | Dual-OS Portfolio";
    }
  }, [isResumeRoute, isMobile, phase, activeOS, targetOS, selectedLoginOS]);

  // Preload the target OS desktop bundle quietly during boot screen
  useEffect(() => {
    if (isResumeRoute || isMobile) return;
    if (phase === "booting" || phase === "boot-manager") {
      if (targetOS === "macos") {
        import("./macos/App");
      } else {
        import("./App");
      }
    }
  }, [isResumeRoute, isMobile, phase, targetOS]);

  if (isResumeRoute) {
    return (
      <Suspense fallback={<DesktopChunkFallback os="web" />}>
        <ResumeWebPage onBack={() => navigateToPath("/")} />
      </Suspense>
    );
  }

  if (isMobile) {
    return (
      <Suspense fallback={<DesktopChunkFallback os="web" />}>
        <MobilePortfolioWebsite onOpenResume={() => navigateToPath("/resume")} />
      </Suspense>
    );
  }

  if (phase === "boot-manager") {
    return <BootManager />;
  }

  if (phase === "booting") {
    return <BootSequence />;
  }

  if (phase === "switching-shutdown") {
    return <ShutdownSequence />;
  }

  if (phase === "powered-off") {
    return <PoweredOffScreen />;
  }

  if (phase === "login" || activeOS === "macos") {
    return (
      <Suspense fallback={<DesktopChunkFallback os="macos" />}>
        <MacOSDesktop
          key={`macos-${sessionEpoch}`}
          managedByPruthviOS={true}
          initialQuickAction={pendingQuickAction}
          onClearQuickAction={clearPendingQuickAction}
          onRequestSwitchToWin95={() => switchOS("win95")}
          onRequestRestart={restartCurrentOS}
          onRequestLogOut={logOut}
          onRequestShutdown={shutDownComputer}
        />
      </Suspense>
    );
  }

  return (
    <Suspense fallback={<DesktopChunkFallback os="win95" />}>
      <Win95Desktop
        key={`win95-${sessionEpoch}`}
        managedByPruthviOS={true}
        initialQuickAction={pendingQuickAction}
        onClearQuickAction={clearPendingQuickAction}
        onRequestSwitchToMacOS={() => switchOS("macos")}
        onRequestRestart={restartCurrentOS}
        onRequestLogOut={logOut}
        onRequestShutdown={shutDownComputer}
      />
    </Suspense>
  );
}
