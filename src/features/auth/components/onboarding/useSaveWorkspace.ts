import {
  useCreateSiteMutation,
  useCreateWorkspaceMutation,
  useRenameWorkspaceMutation,
  useUpdateSiteMutation,
} from "@/app/store";
import { notifyError } from "@/shared/lib/notify";
import type { OnboardingProgress } from "./onboardingProgress";

export function useSaveWorkspace(onSaved: (progress: OnboardingProgress) => void) {
  const [createWorkspace, { isLoading: creatingWorkspace }] = useCreateWorkspaceMutation();
  const [renameWorkspace, { isLoading: renaming }] = useRenameWorkspaceMutation();
  const [createSite, { isLoading: creatingSite }] = useCreateSiteMutation();
  const [updateSite, { isLoading: updatingSite }] = useUpdateSiteMutation();

  const save = async (
    progress: OnboardingProgress,
    name: string,
    domain: string,
  ): Promise<OnboardingProgress | null> => {
    let next = progress;
    const keep = (change: Partial<OnboardingProgress>) => {
      next = { ...next, ...change };
      onSaved(next);
    };

    try {
      if (!next.workspaceId) {
        const created = await createWorkspace({ name }).unwrap();
        keep({ workspaceId: created._id, name });
      } else if (next.name !== name) {
        await renameWorkspace({ id: next.workspaceId, name }).unwrap();
        keep({ name });
      }

      const workspaceId = next.workspaceId as string;
      if (domain && !next.site) {
        keep({ site: await createSite({ workspaceId, name: domain, domain, framework: "html" }).unwrap() });
      } else if (domain && next.site && next.site.domain !== domain) {
        const { siteId } = next.site;
        await updateSite({ workspaceId, siteId, name: domain, domain }).unwrap();
        keep({ site: { ...next.site, name: domain, domain } });
      }
      return next;
    } catch (e) {
      notifyError(e, next.workspaceId ? "Could not save your website." : "Could not create the workspace.");
      return null;
    }
  };

  return { save, saving: creatingWorkspace || renaming || creatingSite || updatingSite };
}
