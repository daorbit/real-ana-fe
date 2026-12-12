import { useMemo } from "react";
import { useGetSearchKeywordsQuery, useSaveSearchKeywordsMutation } from "@/app/store";
import { useDemo } from "@/features/demo/context";
import { demoSearchKeywords } from "@/features/demo/demoSearchKeywords";
import { usePermissions } from "@/features/workspace/context";
import { notify, notifyError } from "@/shared/lib/notify";
import type { SearchType } from "@/shared/types";
import { normalizeKeyword } from "./keywords";

export function useTrackedKeywords({
  workspaceId,
  siteId,
  days,
  type,
}: {
  workspaceId: string;
  siteId: string;
  days: number;
  type: SearchType;
}) {
  const { demo } = useDemo();
  const { canEdit } = usePermissions();
  const real = useGetSearchKeywordsQuery({ workspaceId, siteId, days, type }, { skip: demo });
  const [save, { isLoading: saving }] = useSaveSearchKeywordsMutation();
  const sample = useMemo(() => (demo ? demoSearchKeywords(days) : null), [demo, days]);
  const data = sample ?? real.currentData;
  const queries = data?.keywords.map((k) => k.query) ?? [];

  const write = async (next: string[], done: string) => {
    if (demo) {
      notify.error("The demo is read-only.");
      return false;
    }
    try {
      await save({ workspaceId, siteId, queries: next }).unwrap();
      notify.success(done);
      return true;
    } catch (e) {
      notifyError(e, "Could not save your keywords.");
      return false;
    }
  };

  const add = (text: string) => {
    const query = normalizeKeyword(text);
    if (!query) return Promise.resolve(false);
    if (queries.includes(query)) {
      notify.info("That keyword is already tracked.");
      return Promise.resolve(false);
    }
    return write([...queries, query], "Keyword added.");
  };

  const remove = (query: string) => write(queries.filter((q) => q !== query), "Keyword removed.");

  return {
    data,
    isLoading: !data && real.isFetching,
    error: sample ? undefined : real.error,
    refetch: real.refetch,
    retrying: real.isFetching,
    canEdit: canEdit && !demo,
    saving,
    add,
    remove,
  };
}
