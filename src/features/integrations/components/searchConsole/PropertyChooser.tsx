import { useEffect, useMemo, useState } from "react";
import { Button, Group, Select, Text } from "@mantine/core";
import { RefreshCw } from "lucide-react";
import { useGetSearchConsolePropertiesQuery, useLinkSearchConsolePropertyMutation } from "@/app/store";
import { propertyLabel } from "@/features/searchConsole/searchMetrics";
import { errMessage, notify } from "@/shared/lib/notify";
import type { SearchConsolePropertyOption } from "@/shared/types";
import classes from "./SearchConsole.module.css";

const EMPTY: SearchConsolePropertyOption[] = [];

interface Props {
  workspaceId: string;
  siteId: string;
  current?: string;
  inline?: boolean;
  onDone: () => void;
}

export function PropertyChooser({ workspaceId, siteId, current, inline, onDone }: Props) {
  const { data, isLoading, isFetching, error, refetch } = useGetSearchConsolePropertiesQuery({ workspaceId, siteId });
  const [link, { isLoading: linking }] = useLinkSearchConsolePropertyMutation();
  const [selected, setSelected] = useState<string | null>(current ?? null);

  const properties = data?.properties ?? EMPTY;
  const domain = data?.domain ?? "this site";

  useEffect(() => {
    setSelected((prev) => prev ?? properties[0]?.propertyUrl ?? null);
  }, [properties]);

  const options = useMemo(
    () => properties.map((p) => ({ value: p.propertyUrl, label: propertyLabel(p.propertyUrl) })),
    [properties],
  );

  const save = async () => {
    if (!selected) return;
    try {
      await link({ workspaceId, siteId, propertyUrl: selected }).unwrap();
      notify.success(`${propertyLabel(selected)} linked to ${domain}`);
      onDone();
    } catch (e) {
      notify.error(errMessage(e, "Could not link that property."));
    }
  };

  const actions = (
    <Group gap="xs">
      <Button
        type="button"
        size="compact-sm"
        variant="default"
        leftSection={<RefreshCw size={13} />}
        onClick={() => refetch()}
        loading={isFetching}
      >
        Refresh
      </Button>
      {!inline && (
        <Button type="button" size="compact-sm" variant="subtle" color="gray" onClick={onDone}>
          Cancel
        </Button>
      )}
    </Group>
  );

  if (error) {
    return (
      <div className={classes.chooser} data-inline={inline || undefined}>
        <Text size="sm" c="dimmed">
          {errMessage(error, "Could not load your Search Console properties.")}
        </Text>
        {actions}
      </div>
    );
  }

  if (!isLoading && properties.length === 0) {
    return (
      <div className={classes.chooser} data-inline={inline || undefined}>
        <Text size="sm" fw={600}>
          Quantalog can't see a property for {domain} yet
        </Text>
        <Text size="xs" c="dimmed">
          Add Quantalog's email to the property for {domain} under Users and permissions in Search Console, then
          refresh.
        </Text>
        {actions}
      </div>
    );
  }

  return (
    <div className={classes.chooser} data-inline={inline || undefined}>
      <div className={classes.chooserRow}>
        <Select
          className={classes.select}
          label={`Search Console property for ${domain}`}
          placeholder={isLoading ? "Loading properties…" : "Pick a property"}
          data={options}
          value={selected}
          onChange={setSelected}
          disabled={isLoading}
          allowDeselect={false}
          comboboxProps={{ withinPortal: true }}
        />
        {!inline && (
          <Button type="button" variant="default" onClick={onDone} disabled={linking}>
            Cancel
          </Button>
        )}
        <Button
          type="button"
          disabled={!selected || selected === current}
          loading={linking}
          onClick={() => void save()}
        >
          Link property
        </Button>
      </div>
    </div>
  );
}
