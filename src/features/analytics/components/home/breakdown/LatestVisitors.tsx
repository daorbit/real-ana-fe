import { useDisclosure } from "@mantine/hooks";
import { VisitList, type VisitListProps } from "@/features/analytics/components/home/breakdown/VisitList";
import { VisitorsDrawer } from "@/features/analytics/components/home/breakdown/VisitorsDrawer";
import classes from "@/features/analytics/components/home/breakdown/breakdown.module.css";

const FIRST_VISITS = 6;

export function LatestVisitors({ visits, online, onChoose }: VisitListProps) {
  const [opened, { open, close }] = useDisclosure(false);

  return (
    <section className={classes.section}>
      <h2>Latest visitors</h2>
      {visits.length === 0 && <p className={classes.empty}>No visitors in the last 24 hours.</p>}
      <VisitList visits={visits.slice(0, FIRST_VISITS)} online={online} onChoose={onChoose} />
      {visits.length > FIRST_VISITS && (
        <button type="button" className={classes.more} aria-haspopup="dialog" onClick={open}>
          Show all {visits.length}
        </button>
      )}
      <VisitorsDrawer opened={opened} onClose={close} visits={visits} online={online} onChoose={onChoose} />
    </section>
  );
}
