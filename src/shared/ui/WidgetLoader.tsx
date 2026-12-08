import { Loader } from "@mantine/core";
import classes from "@/shared/ui/WidgetLoader.module.css";

export function WidgetLoader({ bare = false }: { bare?: boolean }) {
  return (
    <div className={classes.root} data-bare={bare || undefined} role="status" aria-label="Loading">
      <Loader size="sm" type="oval" />
    </div>
  );
}
