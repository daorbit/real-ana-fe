import { useTrackSearchKeywordMutation } from "@/app/store";
import { useDemo } from "@/features/demo/context";
import { usePermissions } from "@/features/workspace/context";
import { notify, notifyError } from "@/shared/lib/notify";

export function useTrackKeyword(workspaceId: string, siteId: string) {
  const { demo } = useDemo();
  const { canEdit } = usePermissions();
  const [trackKeyword, { isLoading }] = useTrackSearchKeywordMutation();

  const track = async (query: string) => {
    try {
      const result = await trackKeyword({ workspaceId, siteId, query }).unwrap();
      notify.success(result.added ? "Keyword tracked. See it under Keywords." : "That keyword is already tracked.");
    } catch (e) {
      notifyError(e, "Could not track this keyword.");
    }
  };

  return { enabled: canEdit && !demo, busy: isLoading, track };
}
