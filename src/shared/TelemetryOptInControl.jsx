import React, { useState } from "react";
import { setTelemetryConsent, useVisitorCounter } from "./visitorTracker";

const DISCLOSURE_TEXT =
  "Opt-in only (off by default). When enabled, stores browser/OS/device, proxy-derived coarse city/country & time zone, language, cumulative active time, OS theme used, resume download status, and revisit count. No GPS coordinates and no raw IP addresses are stored.";

export function TelemetryOptInControl({
  variant = "win95",
  isDark = false,
  compact = false,
}) {
  const { telemetryConsent } = useVisitorCounter();
  const [isUpdating, setIsUpdating] = useState(false);

  const handleToggle = async (event) => {
    const nextValue = Boolean(event.target.checked);
    setIsUpdating(true);
    try {
      await setTelemetryConsent(nextValue);
    } finally {
      setIsUpdating(false);
    }
  };

  if (variant === "macos") {
    return (
      <div
        className={`mt-3 p-3 rounded-xl border ${
          isDark
            ? "border-white/10 bg-white/[0.03] text-white/85"
            : "border-black/10 bg-white text-slate-800"
        }`}
        data-testid="telemetry-optin-card"
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-[10px] font-semibold uppercase tracking-wider ${
              isDark ? "text-white/55" : "text-slate-500"
            }`}
          >
            Optional Visit Analytics
          </span>
          <span
            className={`text-[10px] font-medium ${
              telemetryConsent
                ? isDark
                  ? "text-emerald-300"
                  : "text-emerald-700"
                : isDark
                  ? "text-white/45"
                  : "text-slate-500"
            }`}
          >
            {telemetryConsent ? "Enabled" : "Off by default"}
          </span>
        </div>

        <label className="mt-2 flex items-start gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={telemetryConsent}
            disabled={isUpdating}
            onChange={handleToggle}
            data-testid="telemetry-consent-checkbox"
            className="mt-0.5 h-3.5 w-3.5 rounded accent-[#007AFF] cursor-pointer flex-shrink-0"
          />
          <span className="text-[11px] leading-snug">
            <strong className="font-semibold block">
              Share anonymous visit insights
            </strong>
            <span
              className={`block mt-1 text-[10.5px] leading-relaxed ${
                isDark ? "text-white/60" : "text-slate-600"
              }`}
            >
              {DISCLOSURE_TEXT}
            </span>
          </span>
        </label>
      </div>
    );
  }

  return (
    <div
      data-testid="telemetry-optin-card"
      style={{
        marginTop: compact ? "10px" : "12px",
        padding: compact ? "7px 8px" : "8px 10px",
        background: "#d4d0c8",
        border: "1px solid",
        borderColor: "#808080 #ffffff #ffffff #808080",
        fontSize: "11px",
        lineHeight: 1.4,
        color: "#000000",
      }}
    >
      <div
        style={{
          fontWeight: "bold",
          marginBottom: "4px",
          display: "flex",
          justifyContent: "space-between",
          gap: "8px",
        }}
      >
        <span>Optional Visit Analytics</span>
        <span style={{ fontWeight: "normal", color: telemetryConsent ? "#006400" : "#404040" }}>
          {telemetryConsent ? "[Enabled]" : "[Off by default]"}
        </span>
      </div>

      <label
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: "6px",
          cursor: isUpdating ? "wait" : "pointer",
        }}
      >
        <input
          type="checkbox"
          checked={telemetryConsent}
          disabled={isUpdating}
          onChange={handleToggle}
          data-testid="telemetry-consent-checkbox"
          style={{ marginTop: "2px", cursor: "pointer", flexShrink: 0 }}
        />
        <span>
          <strong>Share anonymous visit insights</strong>
          <span style={{ display: "block", marginTop: "3px", color: "#222222", fontSize: "10.5px" }}>
            {DISCLOSURE_TEXT}
          </span>
        </span>
      </label>
    </div>
  );
}

export default TelemetryOptInControl;
