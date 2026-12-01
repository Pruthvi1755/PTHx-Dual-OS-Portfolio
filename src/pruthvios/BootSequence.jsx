import React, { useEffect, useState } from "react";
import { usePruthviOSStore } from "./osStore";
import "./pruthvios.css";

function AppleBootLogo() {
  return (
    <svg width="68" height="68" viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.32c.68-.82 1.14-1.97 1.01-3.12-.98.04-2.17.65-2.87 1.47-.63.72-1.18 1.89-1.03 3.01 1.09.08 2.21-.55 2.89-1.36" />
    </svg>
  );
}

export function BootSequence() {
  const targetOS = usePruthviOSStore((s) => s.targetOS);
  const completeBoot = usePruthviOSStore((s) => s.completeBoot);
  const skipBoot = usePruthviOSStore((s) => s.skipBoot);
  const [progress, setProgress] = useState(8);

  useEffect(() => {
    const start = performance.now();
    const duration = 2000; // Short 2.0s startup within 2-3s budget

    const tick = setInterval(() => {
      const elapsed = performance.now() - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (elapsed >= duration) {
        clearInterval(tick);
        completeBoot();
      }
    }, 60);

    const onKeyDown = (e) => {
      if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
        e.preventDefault();
        skipBoot();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      clearInterval(tick);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [completeBoot, skipBoot]);

  if (targetOS === "macos") {
    return (
      <div
        className="pruthvios-screen pruthvios-boot-macos"
        role="status"
        aria-label="Booting Apple macOS"
      >
        <AppleBootLogo />
        <div className="pruthvios-apple-progress-track">
          <div
            className="pruthvios-apple-progress-bar"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className="pruthvios-screen pruthvios-boot-win95"
      role="status"
      aria-label="Starting Microsoft Windows 95"
    >
      <div className="pruthvios-win95-splash">
        <img
          src="/icons/95icon.png"
          alt="Windows 95 logo"
          width={64}
          height={64}
          style={{ imageRendering: "pixelated", margin: "0 auto 10px" }}
        />
        <div style={{ fontSize: "13px", fontWeight: 700, color: "#0b2545" }}>
          Microsoft
        </div>
        <div
          style={{
            fontSize: "28px",
            fontWeight: 900,
            letterSpacing: "-0.5px",
            color: "#0b2545",
            lineHeight: 1.1,
          }}
        >
          Windows <span style={{ color: "#ffffff", textShadow: "1px 1px 0 #000" }}>95</span>
        </div>
        <div style={{ fontSize: "12px", color: "#1e3a5f", marginTop: "8px" }}>
          Starting PTHx OS Desktop Environment...
        </div>

        <div className="pruthvios-win95-progress-track">
          <div
            className="pruthvios-win95-progress-bar"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
