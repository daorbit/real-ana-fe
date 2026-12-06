import { useEffect, useState } from "react";
import { Button, Radio, Text } from "@mantine/core";
import { ArrowRight, RefreshCw, SearchX } from "lucide-react";
import {
  useGetSearchConsolePropertiesQuery,
  useLinkSearchConsolePropertyMutation,
} from "@/app/store";
import { errMessage, notify } from "@/shared/lib/notify";
import { ErrorState } from "@/shared/ui/ErrorState";
import { propertyLabel } from "../searchMetrics";
import { PropertyPickerSkeleton } from "./SearchSkeletons";
import { PropertyPickerIntro } from "./PropertyPickerIntro";
import { PropertyTile } from "./PropertyTile";
import type { SearchConsolePropertyOption } from "@/shared/types";
import classes from "./picker.module.css";

const EMPTY: SearchConsolePropertyOption[] = [];

export function SearchConsolePropertyPicker({
  workspaceId,
  siteId,
  googleEmail,
  onOpenSetup,
}: {
  workspaceId: string;
  siteId: string;
  googleEmail: string;
  onOpenSetup: () => void;
}) {
  const { data, isLoading, isFetching, error, refetch } = useGetSearchConsolePropertiesQuery({
    workspaceId,
    siteId,
  });
  const [link, { isLoading: linking }] = useLinkSearchConsolePropertyMutation();
  const [selected, setSelected] = useState<string | null>(null);

  const properties = data?.properties ?? EMPTY;
  const domain = data?.domain ?? "this site";
  const chosen = properties.find((p) => p.propertyUrl === selected) ?? null;

  useEffect(() => {
    setSelected(properties[0]?.propertyUrl ?? null);
  }, [properties]);

  const save = async () => {
    if (!chosen) return;
    try {
      await link({ workspaceId, siteId, propertyUrl: chosen.propertyUrl }).unwrap();
      notify.success("Search Console property linked");
    } catch (e) {
      notify.error(errMessage(e, "Could not link that property."));
    }
  };

  if (isLoading) return <PropertyPickerSkeleton />;

  return (
    <div className={classes.layout}>
      <PropertyPickerIntro
        domain={domain}
        googleEmail={googleEmail}
        onOpenSetup={onOpenSetup}
      />

      <section className={classes.panel}>
        <header className={classes.panelHead}>
          <div>
            <Text fw={650} size="sm">
              Properties for {domain}
            </Text>
            <Text size="xs" c="dimmed">
              {properties.length} shared with Quantalog
            </Text>
          </div>
          <Button
            variant="subtle"
            color="gray"
            size="compact-sm"
            leftSection={<RefreshCw size={13} />}
            loading={isFetching}
            onClick={() => refetch()}
          >
            Refresh
          </Button>
        </header>

        {error ? (
          <ErrorState
            compact
            title="Couldn't load your properties"
            description={errMessage(error, "Could not load your Search Console properties.")}
            onRetry={refetch}
            retrying={isFetching}
          />
        ) : properties.length === 0 ? (
          <div className={classes.empty}>
            <SearchX size={22} />
            <Text size="sm" fw={600}>
              Quantalog can't see a property for {domain} yet
            </Text>
            <Text size="xs" c="dimmed">
              Add {googleEmail || "Quantalog's email"} to the property under Users and permissions in Search Console,
              then press Refresh.
            </Text>
          </div>
        ) : (
          <Radio.Group value={selected} onChange={setSelected}>
            <div className={classes.grid}>
              {properties.map((p, i) => (
                <PropertyTile key={p.propertyUrl} property={p} recommended={i === 0} />
              ))}
            </div>
          </Radio.Group>
        )}

        {properties.length > 0 && (
          <footer className={classes.panelFoot}>
            <Text size="xs" c="dimmed" className={classes.footNote}>
              {chosen ? `Linking ${propertyLabel(chosen.propertyUrl)} to ${domain}` : "Select a property to continue"}
            </Text>
            <Button
              size="md"
              disabled={!chosen}
              loading={linking}
              rightSection={<ArrowRight size={16} />}
              onClick={() => void save()}
            >
              Link property
            </Button>
          </footer>
        )}
      </section>
    </div>
  );
}
