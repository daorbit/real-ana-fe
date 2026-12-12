import { createContext, useContext } from "react";
import type { GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import type { GaQuestion } from "@/features/googleAnalytics/board/questions/gaQuestions";

export const BROWSE_ALL_WIDGETS = "all";

export type GaBoardControlsValue = {
  openPicker: (widgetId?: string) => void;
  editWidget: (panelId: string, spec: GaWidgetSpec) => void;
  addQuestion: (question: GaQuestion) => void;
};

export const GaBoardControls = createContext<GaBoardControlsValue>({
  openPicker: () => undefined,
  editWidget: () => undefined,
  addQuestion: () => undefined,
});

export function useGaBoardControls(): GaBoardControlsValue {
  return useContext(GaBoardControls);
}
