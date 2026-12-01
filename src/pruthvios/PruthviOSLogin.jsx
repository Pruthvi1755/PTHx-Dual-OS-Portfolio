import React, { useState } from "react";
import { usePruthviOSStore } from "./osStore";
import { PROFILE } from "../shared/portfolioData";
import "./pruthvios.css";

function ClassicAppleSvg({ size = 32, color = "currentColor" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      aria-hidden="true"
    >
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.32c.68-.82 1.14-1.97 1.01-3.12-.98.04-2.17.65-2.87 1.47-.63.72-1.18 1.89-1.03 3.01 1.09.08 2.21-.55 2.89-1.36" />
    </svg>
  );
}

export function PruthviOSLogin() {
  const selectedLoginOS = usePruthviOSStore((s) => s.selectedLoginOS);
  const setSelectedLoginOS = usePruthviOSStore((s) => s.setSelectedLoginOS);
  const soundEnabled = usePruthviOSStore((s) => s.soundEnabled);
  const toggleSound = usePruthviOSStore((s) => s.toggleSound);
  const loginAndBoot = usePruthviOSStore((s) => s.loginAndBoot);

  const [usernameInput, setUsernameInput] = useState("Guest");
  const [passwordInput, setPasswordInput] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    loginAndBoot(selectedLoginOS, usernameInput);
  };

  const handleQuickLaunch = (actionType) => {
    loginAndBoot(selectedLoginOS, usernameInput || "Guest", {
      type: actionType,
    });
  };

  return (
    <div className="pruthvios-screen pruthvios-login-bg">
      <div
        className="pruthvios-login-dialog"
        role="dialog"
        aria-labelledby="pruthvios-login-title"
      >
        <div className="pruthvios-titlebar">
          <div className="pruthvios-titlebar-left">
            <img
              src="/icons/95icon.png"
              alt=""
              width={16}
              height={16}
              style={{ imageRendering: "pixelated" }}
            />
            <span id="pruthvios-login-title">PTHx Dual-Boot Logon</span>
          </div>
          <button
            type="button"
            className="pruthvios-sound-btn"
            onClick={toggleSound}
            aria-pressed={soundEnabled}
            title={soundEnabled ? "Mute startup sound" : "Enable startup sound"}
          >
            <span>{soundEnabled ? "🔊 Sound On" : "🔇 Muted"}</span>
          </button>
        </div>

        <form className="pruthvios-dialog-body" onSubmit={handleSubmit}>
          <div className="pruthvios-brand-banner">
            <div className="pruthvios-brand-emblem" aria-hidden="true">
              <span
                style={{
                  color: "#ffffff",
                  fontWeight: 800,
                  fontSize: "13px",
                  letterSpacing: "-0.4px",
                }}
              >
                PTH
              </span>
              <span
                style={{
                  color: "#60a5fa",
                  fontWeight: 700,
                  fontSize: "13px",
                }}
              >
                x
              </span>
            </div>
            <div>
              <h1 className="pruthvios-brand-title">PTHx</h1>
              <p className="pruthvios-brand-subtitle">
                {PROFILE.shortTitle} · Dual-OS Workstation
              </p>
              <p
                className="pruthvios-brand-subtitle"
                style={{ fontSize: "11px", opacity: 0.78, marginTop: "1px" }}
              >
                Two Worlds. One Identity.
              </p>
            </div>
          </div>

          <div className="pruthvios-form-grid">
            <label htmlFor="pruthvios-username" className="pruthvios-label">
              User name:
            </label>
            <div className="pruthvios-input-wrap">
              <input
                id="pruthvios-username"
                className="pruthvios-input"
                type="text"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="Guest"
                autoComplete="username"
              />
            </div>

            <label htmlFor="pruthvios-password" className="pruthvios-label">
              Password:
            </label>
            <div className="pruthvios-input-wrap">
              <input
                id="pruthvios-password"
                className="pruthvios-input"
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Leave blank for Guest access"
                autoComplete="current-password"
              />
              <span className="pruthvios-helper">
                No password required — click Login to boot immediately as Guest.
              </span>
            </div>
          </div>

          <div className="pruthvios-os-fieldset">
            <div className="pruthvios-os-legend">Select Operating System:</div>
            <div className="pruthvios-os-grid" role="radiogroup" aria-label="Operating System">
              <button
                type="button"
                role="radio"
                aria-checked={selectedLoginOS === "win95"}
                onClick={() => setSelectedLoginOS("win95")}
                className={`pruthvios-os-card ${
                  selectedLoginOS === "win95" ? "is-selected" : ""
                }`}
              >
                <img
                  src="/icons/95icon.png"
                  alt="Microsoft Windows 95 logo"
                  className="pruthvios-os-logo"
                  style={{ imageRendering: "pixelated" }}
                />
                <div>
                  <div className="pruthvios-os-name">Microsoft Windows 95</div>
                  <div className="pruthvios-os-desc">Classic Retro Desktop</div>
                </div>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={selectedLoginOS === "macos"}
                onClick={() => setSelectedLoginOS("macos")}
                className={`pruthvios-os-card ${
                  selectedLoginOS === "macos" ? "is-selected" : ""
                }`}
              >
                <div className="pruthvios-os-logo" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <ClassicAppleSvg
                    size={28}
                    color={selectedLoginOS === "macos" ? "#ffffff" : "#111111"}
                  />
                </div>
                <div>
                  <div className="pruthvios-os-name">Apple macOS</div>
                  <div className="pruthvios-os-desc">Glassmorphic Dock Desktop</div>
                </div>
              </button>
            </div>
          </div>

          <div className="pruthvios-actions">
            <span className="pruthvios-helper">
              Tip: You can switch between Windows 95 and macOS anytime inside either OS.
            </span>
            <button type="submit" className="pruthvios-primary-btn">
              Login
            </button>
          </div>

          <div className="pruthvios-quick-access" aria-label="Recruiter Quick Access">
            <span className="pruthvios-quick-label">Quick Access:</span>
            <div className="pruthvios-quick-links">
              <button
                type="button"
                className="pruthvios-quick-btn"
                onClick={() => handleQuickLaunch("resume")}
              >
                Resume
              </button>
              <button
                type="button"
                className="pruthvios-quick-btn"
                onClick={() => handleQuickLaunch("projects")}
              >
                Projects
              </button>
              <a
                className="pruthvios-quick-btn"
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub ↗
              </a>
              <button
                type="button"
                className="pruthvios-quick-btn"
                onClick={() => handleQuickLaunch("contact")}
              >
                Contact
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
