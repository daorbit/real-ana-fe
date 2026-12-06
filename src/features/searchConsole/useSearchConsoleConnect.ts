import { useOpenAppSetup } from "@/features/integrations/hooks/useOpenAppSetup";

export function useSearchConsoleConnect() {
  return useOpenAppSetup("search-console");
}
