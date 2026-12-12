import { Button } from "@mantine/core";
import { BellRing } from "lucide-react";
import { RefreshButton } from "@/shared/ui/Refresh";
import type { useAlerts } from "@/features/alerts/hooks/useAlerts";
import type { useAlertTest } from "@/features/alerts/hooks/useAlertTest";

export function AlertsActions({
  alerts,
  test,
  canEdit,
}: {
  alerts: ReturnType<typeof useAlerts>;
  test: ReturnType<typeof useAlertTest>;
  canEdit: boolean;
}) {
  return (
    <>
      <RefreshButton onRefresh={alerts.refresh} refreshing={alerts.refreshing} lastUpdated={alerts.lastUpdated} />
      {canEdit && (
        <Button variant="default" leftSection={<BellRing size={15} />} loading={test.sending} onClick={() => void test.send()}>
          Send a test
        </Button>
      )}
    </>
  );
}
