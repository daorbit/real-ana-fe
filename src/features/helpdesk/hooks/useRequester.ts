import { useMemo } from "react";
import { useAuth } from "@/features/auth/context";
import { useWorkspace } from "@/features/workspace/context";
import { SAMPLE_CUSTOMER_ID } from "../config/samplePeople";
import type { Requester } from "../types";

export function useRequester(): Requester {
  const { user } = useAuth();
  const { active } = useWorkspace();
  const id = user?.id ?? SAMPLE_CUSTOMER_ID;
  const email = user?.email ?? "";
  const name = user?.name || email || "Customer";
  const workspace = active?.name ?? "No workspace";
  const plan = active?.billing?.plan.name ?? "Free";
  const avatar = user?.avatarUrl || undefined;

  return useMemo(() => ({ id, name, email, workspace, plan, avatar }), [id, name, email, workspace, plan, avatar]);
}
