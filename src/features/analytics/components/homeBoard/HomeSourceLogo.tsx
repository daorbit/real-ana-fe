import { Tooltip } from "@mantine/core";
import { QuantalogMark } from "@/shared/ui/QuantalogMark";
import type { WidgetId } from "@/features/analytics/widgetCatalog";
import { SOURCE_LABELS, widgetLook } from "@/features/analytics/components/homeBoard/homeWidgetLook";
import classes from "@/features/analytics/components/homeBoard/homeBoard.module.css";

const GOOGLE_LOGOS: Partial<Record<string, string>> = {
  search: "/brands/google-search-console.svg",
  ga: "/brands/google-analytics.svg",
};

export function HomeSourceLogo({ id }: { id: WidgetId }) {
  const { source } = widgetLook(id);
  const label = SOURCE_LABELS[source];
  const logo = GOOGLE_LOGOS[source];

  return (
    <Tooltip label={`From ${label}`} withArrow openDelay={300}>
      <span className={classes.sourceLogo} role="img" aria-label={`From ${label}`}>
        {logo ? (
          <img src={logo} alt="" width={13} height={13} loading="lazy" decoding="async" />
        ) : (
          <QuantalogMark size={13} />
        )}
      </span>
    </Tooltip>
  );
}
