import React from "react";

export interface TelemetryOptInControlProps {
  variant?: "win95" | "macos";
  isDark?: boolean;
  compact?: boolean;
}

export function TelemetryOptInControl(
  props: TelemetryOptInControlProps
): React.JSX.Element;

export default TelemetryOptInControl;
