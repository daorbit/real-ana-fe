import { useMemo } from "react";
import { useUrlParam } from "@/shared/lib/useUrlParams";
import { useGetSearchWebVitalsQuery } from "@/app/store";
import { errMessage } from "@/shared/lib/notify";
import { ErrorState } from "@/shared/ui/ErrorState";
import { useDemo } from "@/features/demo/context";
import { demoSearchWebVitals } from "@/features/demo/demoSearchVitals";
import type { SearchVitalsDevice } from "@/shared/types";
import { SearchSegmented } from "../SearchSegmented";
import { VitalsSkeleton } from "../SearchSkeletons";
import { tabIntro } from "../../searchConsoleTabs";
import { SearchTabSubbar } from "../SearchTabSubbar";
import { VitalsFallbackSummary, VitalsSummary } from "./VitalsSummary";
import { VitalCards } from "./VitalCards";
import { VitalTrendCard } from "./VitalTrendCard";
import { VitalPagesTable } from "./VitalPagesTable";
import { VitalsFallback } from "./VitalsFallback";
import classes from "../searchConsole.module.css";

const DEVICES: { value: SearchVitalsDevice; label: string }[] = [
  { value: "mobile", label: "Mobile" },
  { value: "desktop", label: "Desktop" },
  { value: "all", label: "All devices" },
];

const DEVICE_IDS = DEVICES.map((d) => d.value);

export function SearchVitalsTab({
  workspaceId,
  siteId,
  onOpenPage,
}: {
  workspaceId: string;
  siteId: string;
  onOpenPage: (url: string) => void;
}) {
  const [device, setDevice] = useUrlParam<SearchVitalsDevice>("device", "mobile", DEVICE_IDS);
  const { demo } = useDemo();
  const real = useGetSearchWebVitalsQuery({ workspaceId, siteId, device }, { skip: demo });
  const sample = useMemo(() => (demo ? demoSearchWebVitals(device) : null), [demo, device]);
  const data = sample ?? real.currentData;

  const summary = !data ? undefined : data.status === "ready" ? (
    <VitalsSummary data={data} />
  ) : (
    <VitalsFallbackSummary data={data} />
  );

  const body = data ? (
    data.status === "ready" ? (
      <>
        <VitalCards data={data} />
        <VitalTrendCard data={data} />
        <VitalPagesTable workspaceId={workspaceId} siteId={siteId} device={device} onOpenPage={onOpenPage} />
      </>
    ) : (
      <VitalsFallback workspaceId={workspaceId} siteId={siteId} />
    )
  ) : real.error && !real.isFetching ? (
    <ErrorState
      compact
      title="Couldn't load Web vitals"
      description={errMessage(real.error, "Web vitals could not be loaded from Google.")}
      onRetry={real.refetch}
      retrying={real.isFetching}
    />
  ) : (
    <VitalsSkeleton />
  );

  return (
    <div className={classes.section}>
      <SearchTabSubbar
        intro={tabIntro("vitals")}
        summary={summary}
        aside={<SearchSegmented items={DEVICES} value={device} onChange={setDevice} label="Device" size="sm" />}
      />
      {body}
    </div>
  );
}
