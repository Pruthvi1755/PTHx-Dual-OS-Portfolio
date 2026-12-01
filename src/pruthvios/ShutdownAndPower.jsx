import React, { useEffect } from "react";
import { usePruthviOSStore } from "./osStore";
import "./pruthvios.css";

export function ShutdownSequence() {
  const activeOS = usePruthviOSStore((s) => s.activeOS);
  const shutdownAction = usePruthviOSStore((s) => s.shutdownAction);
  const completeShutdownSequence = usePruthviOSStore(
    (s) => s.completeShutdownSequence,
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      completeShutdownSequence();
    }, 1000);
    return () => clearTimeout(timer);
  }, [completeShutdownSequence]);

  const label =
    activeOS === "win95"
      ? shutdownAction === "shutdown"
        ? "Windows 95 is shutting down..."
        : "Windows 95 is restarting..."
      : shutdownAction === "shutdown"
        ? "Shutting down macOS..."
        : "Restarting macOS...";

  return (
    <div
      className="pruthvios-screen pruthvios-shutdown-overlay"
      role="status"
      aria-live="polite"
    >
      {activeOS === "win95" ? (
        <div
          style={{
            padding: "18px 28px",
            background: "#008080",
            border: "2px solid #c0c0c0",
            boxShadow: "0 12px 32px rgba(0,0,0,0.65)",
          }}
        >
          <div style={{ fontSize: "18px", fontWeight: 700, color: "#ff9900" }}>
            {label}
          </div>
          <div style={{ fontSize: "12px", color: "#ffffff", marginTop: "6px" }}>
            Please wait while PTHx OS saves your session.
          </div>
        </div>
      ) : (
        <div>
          <div style={{ fontSize: "16px", fontWeight: 500, color: "#e5e5e5" }}>
            {label}
          </div>
        </div>
      )}
    </div>
  );
}

export function PoweredOffScreen() {
  const powerOnComputer = usePruthviOSStore((s) => s.powerOnComputer);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        powerOnComputer();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [powerOnComputer]);

  return (
    <div
      className="pruthvios-screen pruthvios-shutdown-overlay"
      onClick={powerOnComputer}
      role="button"
      tabIndex={0}
      aria-label="Press Enter or click to power on"
      style={{ cursor: "pointer" }}
    >
      <div
        style={{
          fontSize: "15px",
          color: "#ffffff",
          letterSpacing: "0.01em",
        }}
      >
        Press Enter or click anywhere to power on
      </div>
    </div>
  );
}
