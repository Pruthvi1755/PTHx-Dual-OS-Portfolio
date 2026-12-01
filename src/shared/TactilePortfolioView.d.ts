import type { Ref, SyntheticEvent } from "react";

export interface TactilePortfolioViewProps {
  onOpenResume?: (event?: SyntheticEvent) => void;
  sectionRefs?: Record<string, Ref<HTMLElement>>;
}

export function TactilePortfolioView(props?: TactilePortfolioViewProps): JSX.Element;
