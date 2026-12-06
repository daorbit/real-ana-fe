import { useMemo, useState } from "react";
import { Button, Group, Select, Text } from "@mantine/core";
import { RefreshCw } from "lucide-react";
import { useGetGoogleAnalyticsPropertiesQuery, useSetGoogleAnalyticsPropertyMutation } from "@/app/store";
import { errMessage, notify } from "@/shared/lib/notify";
import classes from "../searchConsole/SearchConsole.module.css";

interface Props {
  workspaceId: string;
  current?: string;
}

export function GaPropertyChooser({ workspaceId, current }: Props) {
  const { data, isLoading, isFetching, error, refetch } = useGetGoogleAnalyticsPropertiesQuery(workspaceId);
  const [save, { isLoading: saving }] = useSetGoogleAnalyticsPropertyMutation();
  const [selected, setSelected] = useState<string | null>(current || null);

  const properties = useMemo(() => data?.properties ?? [], [data]);
  const options = useMemo(() => {
    const byAccount = new Map<string, { value: string; label: string }[]>();
    for (const p of properties) {
      const items = byAccount.get(p.accountName) ?? [];
      items.push({ value: p.propertyId, label: `${p.displayName} · ${p.propertyId}` });
      byAccount.set(p.accountName, items);
    }
    return [...byAccount].map(([group, items]) => ({ group: group || "Properties", items }));
  }, [properties]);

  const submit = async () => {
    if (!selected) return;
    try {
      const result = await save({ workspaceId, propertyId: selected }).unwrap();
      notify.success(`Showing ${result.propertyName} in your GA4 widgets`);
    } catch (e) {
      notify.error(errMessage(e, "Could not use that property."));
    }
  };

  const refresh = (
    <Button type="button" size="compact-sm" variant="default" leftSection={<RefreshCw size={13} />} onClick={() => refetch()} loading={isFetching}>
      Refresh
    </Button>
  );

  if (error) {
    return (
      <Group gap="sm" justify="space-between">
        <Text size="sm" c="dimmed">{errMessage(error, "Could not load your GA4 properties.")}</Text>
        {refresh}
      </Group>
    );
  }

  if (!isLoading && properties.length === 0) {
    return (
      <Group gap="sm" justify="space-between" wrap="nowrap">
        <Text size="sm" c="dimmed">
          This Google account can't see any GA4 property. Ask the property owner to add it as a Viewer, or switch account.
        </Text>
        {refresh}
      </Group>
    );
  }

  return (
    <div className={classes.chooserRow}>
      <Select
        className={classes.select}
        label="GA4 property"
        placeholder={isLoading ? "Loading properties…" : "Pick a property"}
        data={options}
        value={selected}
        onChange={setSelected}
        disabled={isLoading}
        searchable
        allowDeselect={false}
        comboboxProps={{ withinPortal: true }}
      />
      <Button type="button" disabled={!selected || selected === current} loading={saving} onClick={() => void submit()}>
        {current ? "Switch property" : "Use property"}
      </Button>
    </div>
  );
}
