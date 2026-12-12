import { SaveBarProvider } from "@/shared/ui/SaveBar";
import { ErrorState } from "@/shared/ui/ErrorState";
import { QuantalogAppGate } from "@/features/integrations/components/quantalogApps/QuantalogAppGate";
import { AlertsBody } from "@/features/alerts/components/AlertsBody";
import { AlertsSkeleton } from "@/features/alerts/components/AlertsSkeleton";
import type { useAlerts } from "@/features/alerts/hooks/useAlerts";

export function AlertsPanel({
  workspaceId,
  alertsOn,
  goalsOn,
  canEdit,
  alerts,
}: {
  workspaceId: string | undefined;
  alertsOn: boolean;
  goalsOn: boolean;
  canEdit: boolean;
  alerts: ReturnType<typeof useAlerts>;
}) {
  if (!alertsOn) return <QuantalogAppGate app="alerts" />;
  if (alerts.failed) return <ErrorState onRetry={() => void alerts.refresh()} retrying={alerts.refreshing} />;
  if (alerts.loading || !alerts.overview) return <AlertsSkeleton />;

  return (
    <SaveBarProvider>
      <AlertsBody workspaceId={workspaceId} overview={alerts.overview} canEdit={canEdit} goalsOn={goalsOn} />
    </SaveBarProvider>
  );
}
