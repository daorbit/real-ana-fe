import { useAdminToolsAccess } from "@/features/auth/context";

export function useSupportDeskAccess(): boolean {
  return useAdminToolsAccess() === "full" || import.meta.env.DEV;
}
