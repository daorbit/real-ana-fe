import { useCallback } from "react";
import { useUpdateWorkspaceSetupMutation } from "@/app/store";
import { useDemo } from "@/features/demo/context";
import { usePermissions, useWorkspace } from "@/features/workspace/context";
import { notify, notifyError } from "@/shared/lib/notify";
import type { UseCaseId } from "@/shared/types";

const NO_USE_CASES: UseCaseId[] = [];
const NO_STEPS: string[] = [];

type Patch = { useCases: UseCaseId[] } | { stepId: string; done: boolean } | { dismissed: boolean };

export function useWorkspaceSetup() {
  const { active } = useWorkspace();
  const { demo } = useDemo();
  const { canEdit, canAdmin } = usePermissions();
  const [update, { isLoading }] = useUpdateWorkspaceSetupMutation();
  const workspaceId = active?._id;
  const setup = active?.setup;

  const run = useCallback(
    async (patch: Patch, failure: string) => {
      if (!workspaceId) return false;
      if (demo) {
        notify.error("Demo data is read-only. Turn off demo mode to change your setup.");
        return false;
      }
      try {
        await update({ workspaceId, ...patch }).unwrap();
        return true;
      } catch (e) {
        notifyError(e, failure);
        return false;
      }
    },
    [workspaceId, demo, update],
  );

  return {
    useCases: setup?.useCases ?? NO_USE_CASES,
    done: setup?.done ?? NO_STEPS,
    dismissed: Boolean(setup?.dismissedAt),
    canEdit,
    canChooseUseCases: canAdmin,
    saving: isLoading,
    saveUseCases: (useCases: UseCaseId[]) => run({ useCases }, "Could not save your use cases."),
    setStep: (stepId: string, done: boolean) => run({ stepId, done }, "Could not update the checklist."),
    setDismissed: (dismissed: boolean) => run({ dismissed }, "Could not update the checklist."),
  };
}
