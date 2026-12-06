import { createContext, useContext } from "react";

export const DockedContext = createContext(false);

export function useDocked(): boolean {
  return useContext(DockedContext);
}
