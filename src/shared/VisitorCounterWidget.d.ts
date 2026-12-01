import type { FC } from "react";

export interface VisitorCounterWidgetProps {
  os?: "win95" | "macos";
}

export const VisitorCounterWidget: FC<VisitorCounterWidgetProps>;
export default VisitorCounterWidget;
