import type { DockviewApi } from "dockview-react";
import { addedWidgets, addWidget } from "@/features/googleAnalytics/board/gaDock";
import { questionSpecs, type GaQuestion } from "@/features/googleAnalytics/board/questions/gaQuestions";

export function addQuestionWidgets(api: DockviewApi, question: GaQuestion): number {
  const onBoard = new Set(addedWidgets(api).split(",").filter(Boolean));
  const panels = questionSpecs(question, onBoard).map((spec) => addWidget(api, spec));
  panels[0]?.api.setActive();
  return panels.length;
}
