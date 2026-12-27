import type { ReactNode } from "react";
import { HomeSkeleton } from "@/features/analytics/components/home/HomeSkeleton";
import { useSourceStatus } from "@/features/connectData/hooks/useSourceStatus";
import type { Site } from "@/shared/types";
import { boardLayoutFor } from "./boardLayout";
import { SourceBoard } from "./SourceBoard";

type Props = { workspaceId: string; sites: Site[]; title: string; toolbar: ReactNode; children: ReactNode };

export function SourceHome({ workspaceId, sites, title, toolbar, children }: Props) {
  const status = useSourceStatus(workspaceId, sites);
  const layout = boardLayoutFor(status.showsGa, status.showsSearch);

  if (!status.loading && layout) {
    return <SourceBoard title={title} workspaceId={workspaceId} sites={sites} status={status} layout={layout} />;
  }
  return (
    <>
      {toolbar}
      {status.loading ? <HomeSkeleton /> : children}
    </>
  );
}
