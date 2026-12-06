import { createContext, useContext } from "react";

export type GaBoardControlsValue = {
  openPicker: (widgetId?: string) => void;
};

export const GaBoardControls = createContext<GaBoardControlsValue>({ openPicker: () => undefined });

export function useGaBoardControls(): GaBoardControlsValue {
  return useContext(GaBoardControls);
}
