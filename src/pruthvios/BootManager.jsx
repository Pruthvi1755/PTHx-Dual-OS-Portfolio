import React, { useEffect, useState } from "react";
import { usePruthviOSStore } from "./osStore";
import "./pruthvios.css";

const BOOT_ENTRIES = [
  {
    id: "win95",
    label: "Microsoft Windows 95",
    sub: "Retro 1995 Desktop · Portfolio & Classics",
  },
  {
    id: "macos",
    label: "Apple macOS",
    sub: "Modern Dock & Finder · Live GitHub Portfolio",
  },
];

export function BootManager() {
  const targetOS = usePruthviOSStore((s) => s.targetOS);
  const bootFromManager = usePruthviOSStore((s) => s.bootFromManager);
  const logOut = usePruthviOSStore((s) => s.logOut);

  const [highlighted, setHighlighted] = useState(targetOS || "macos");
  const [countdown, setCountdown] = useState(3);
  const [countdownPaused, setCountdownPaused] = useState(false);

  useEffect(() => {
    setHighlighted(targetOS || "macos");
  }, [targetOS]);

  useEffect(() => {
    if (countdownPaused) return undefined;
    if (countdown <= 0) {
      bootFromManager(highlighted);
      return undefined;
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, countdownPaused, highlighted, bootFromManager]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "Tab") {
        e.preventDefault();
        setCountdownPaused(true);
        setHighlighted((prev) => (prev === "win95" ? "macos" : "win95"));
      } else if (e.key === "Enter") {
        e.preventDefault();
        bootFromManager(highlighted);
      } else if (e.key === "Escape") {
        e.preventDefault();
        logOut();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [highlighted, bootFromManager, logOut]);

  return (
    <div
      className="pruthvios-screen pruthvios-bootmgr"
      role="dialog"
      aria-label="PTHx OS Boot Manager"
    >
      <div className="pruthvios-bootmgr-box">
        <div className="pruthvios-bootmgr-header">PTHX OS BOOT MANAGER</div>

        <p className="pruthvios-bootmgr-sub">
          Choose an operating system to start, or use arrow keys to highlight your
          choice and press ENTER:
        </p>

        <div className="pruthvios-bootmgr-list" role="listbox" aria-label="Bootable Systems">
          {BOOT_ENTRIES.map((entry) => {
            const isSelected = highlighted === entry.id;
            return (
              <button
                key={entry.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  setHighlighted(entry.id);
                  bootFromManager(entry.id);
                }}
                onMouseEnter={() => {
                  setHighlighted(entry.id);
                  setCountdownPaused(true);
                }}
                className={`pruthvios-bootmgr-option ${
                  isSelected ? "is-active" : ""
                }`}
              >
                <div>
                  <div>{isSelected ? `► ${entry.label}` : `  ${entry.label}`}</div>
                  <div style={{ fontSize: "11px", opacity: 0.78, marginTop: "2px" }}>
                    {entry.sub}
                  </div>
                </div>
                <span style={{ fontSize: "11px" }}>
                  {isSelected ? "[ENTER]" : ""}
                </span>
              </button>
            );
          })}
        </div>

        <div className="pruthvios-bootmgr-footer">
          <span>
            {countdownPaused
              ? "Auto-boot paused · Press ENTER or click an OS"
              : `Seconds until the highlighted choice starts automatically: ${countdown}`}
          </span>
          <div className="pruthvios-bootmgr-actions">
            <button
              type="button"
              className="pruthvios-bootmgr-btn"
              onClick={logOut}
            >
              Esc = Login
            </button>
            <button
              type="button"
              className="pruthvios-bootmgr-btn primary"
              onClick={() => bootFromManager(highlighted)}
            >
              Boot Selected
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
