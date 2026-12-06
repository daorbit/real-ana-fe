import { useMemo, type ReactNode } from "react";
import { useSearchConsoleConnect } from "@/features/searchConsole/useSearchConsoleConnect";
import { SearchWidgetsContext } from "@/features/searchConsole/widgets/searchWidgetsContext";

export function SearchWidgetsProvider({ children }: { children: ReactNode }) {
  const { connect, connecting } = useSearchConsoleConnect();
  const value = useMemo(() => ({ connect, connecting }), [connect, connecting]);

  return <SearchWidgetsContext.Provider value={value}>{children}</SearchWidgetsContext.Provider>;
}
