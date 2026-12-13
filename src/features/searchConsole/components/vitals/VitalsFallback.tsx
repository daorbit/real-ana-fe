import { useGetFieldVitalsQuery } from "@/app/store";
import { errMessage } from "@/shared/lib/notify";
import { ErrorState } from "@/shared/ui/ErrorState";
import { VitalsPanel } from "@/features/seo/components/VitalsPanel";
import { VitalsSkeleton } from "../SearchSkeletons";

const VISITOR_DAYS = 30;

export function VitalsFallback({ workspaceId, siteId }: { workspaceId: string; siteId: string }) {
  const field = useGetFieldVitalsQuery({ workspaceId, siteId, days: VISITOR_DAYS });
  if (field.isLoading) return <VitalsSkeleton />;

  return field.error ? (
    <ErrorState
      compact
      title="Couldn't load visitor vitals"
      description={errMessage(field.error, "Vitals from your visitors could not be loaded.")}
      onRetry={field.refetch}
      retrying={field.isFetching}
    />
  ) : (
    <VitalsPanel vitals={field.data} />
  );
}
