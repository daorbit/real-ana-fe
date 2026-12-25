import { VisitList, type VisitListProps } from "@/features/analytics/components/home/breakdown/VisitList";
import type { HomeVisit } from "@/shared/types";
import { PanelDrawer } from "@/shared/ui/PanelDrawer";
import classes from "@/features/analytics/components/home/breakdown/breakdown.module.css";

type Props = VisitListProps & { opened: boolean; onClose: () => void };

export function VisitorsDrawer({ opened, onClose, visits, online, onChoose }: Props) {
  const showOnMap = (visit: HomeVisit) => {
    onClose();
    onChoose(visit);
  };

  return (
    <PanelDrawer
      opened={opened}
      onClose={onClose}
      ariaLabel="Latest visitors"
      size={440}
      header={
        <div className={classes.drawerHead}>
          <h2>Latest visitors</h2>
          <p>The latest {visits.length} from the last 24 hours. Click one to see it on the map.</p>
        </div>
      }
    >
      <VisitList visits={visits} online={online} onChoose={showOnMap} />
    </PanelDrawer>
  );
}
