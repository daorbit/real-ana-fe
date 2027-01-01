import { AppShell } from "@/app/AppShell";
import { PageHeader } from "@/shared/ui/Page";
import { Bricks } from "@/shared/ui/Bricks";
import type { BrickRow } from "@/shared/lib/brickRows";
import { useTitle } from "@/shared/lib/useTitle";
import { DOCS_SLUGS } from "@/shared/lib/docsSlugs";
import { useWorkspace } from "@/features/workspace/context";
import { useGaDateRange } from "@/features/googleAnalytics/range/useGaDateRange";
import { GaSetupScreen } from "@/features/googleAnalytics/setup/GaSetupScreen";
import { useGaWidgetSource } from "@/features/googleAnalytics/widgets/useGaWidgetSource";
import { GaPageHeader } from "@/features/googleAnalytics/board/GaPageHeader";
import { GaReadyPage } from "@/features/googleAnalytics/board/GaReadyPage";
import { useGaBoardFilters } from "@/features/googleAnalytics/filters/useGaBoardFilters";

const LOADING_ROWS: BrickRow[] = [{ height: 330 }, { height: 360, cols: 3 }];

export default function GoogleAnalytics() {
  useTitle("Google Analytics");
  const workspaceId = useWorkspace().active?._id;
  const [dates, setDates] = useGaDateRange(workspaceId);
  const filters = useGaBoardFilters();
  const source = useGaWidgetSource({ workspaceId, dates, filter: filters.encoded });

  if (source.kind === "ready") {
    return (
      <AppShell>
        <GaReadyPage key={source.workspaceId} source={source} dates={dates} onDates={setDates} filters={filters} />
      </AppShell>
    );
  }

  return (
    <AppShell>
      {source.kind === "loading" ? (
        <>
          <GaPageHeader description="Your GA4 numbers, inside Quantalog." />
          <Bricks rows={LOADING_ROWS} />
        </>
      ) : (
        <>
          <PageHeader docsPath={DOCS_SLUGS.googleAnalytics} />
          <GaSetupScreen workspaceId={workspaceId} source={source} />
        </>
      )}
    </AppShell>
  );
}
