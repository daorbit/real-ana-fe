import type { GaBoardWidget } from "@/features/googleAnalytics/board/gaBoardWidgets";

const HISTORY_LIMIT = 50;

export type GaBoardChange = (widgets: GaBoardWidget[]) => GaBoardWidget[];

export type GaBoardHistory = { edited: GaBoardWidget[] | null; past: GaBoardWidget[][]; group: string | null };

export type GaBoardAction =
  | { type: "change"; base: GaBoardWidget[]; change: GaBoardChange; group?: string; silent?: boolean }
  | { type: "undo" }
  | { type: "forget" };

export const EMPTY_HISTORY: GaBoardHistory = { edited: null, past: [], group: null };

export function boardHistory(state: GaBoardHistory, action: GaBoardAction): GaBoardHistory {
  if (action.type === "forget") return state.past.length ? { ...state, past: [], group: null } : state;
  if (action.type === "undo") {
    const previous = state.past[state.past.length - 1];
    return previous ? { edited: previous, past: state.past.slice(0, -1), group: null } : state;
  }
  const current = state.edited ?? action.base;
  const next = action.change(current);
  if (next === current) return state;
  const sameGroup = Boolean(action.group) && action.group === state.group;
  if (action.silent || sameGroup) return { ...state, edited: next };
  return { edited: next, past: [...state.past, current].slice(-HISTORY_LIMIT), group: action.group ?? null };
}
