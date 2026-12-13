import { Anchor, Button, Stack, Text } from "@mantine/core";
import { Eye, Layers, LockOpen, Power, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import type { WorkspaceAppId } from "@/shared/types";
import { StartFeatures, StartHero, StartScreen } from "@/shared/ui/start/StartScreen";
import { BrandMark } from "@/features/integrations/components/logos/BrandMarks";
import { useToggleWorkspaceApp } from "@/features/integrations/hooks/useToggleWorkspaceApp";
import { useAppUnlock } from "@/features/integrations/hooks/useAppUnlock";
import { WORKSPACE_APP_INFO } from "@/features/integrations/lib/quantalogApps";
import { appsPath } from "@/features/integrations/lib/appsPath";
import { AppUnlockCheckout } from "./AppUnlockCheckout";

const FEATURE_ICONS = [Layers, ShieldCheck, Eye];

export function QuantalogAppGate({ app }: { app: WorkspaceAppId }) {
  const info = WORKSPACE_APP_INFO[app];
  const toggle = useToggleWorkspaceApp(app);
  const unlock = useAppUnlock(app);

  return (
    <StartScreen>
      <StartHero id={`${app}-gate-title`} mark={<BrandMark id={info.tileId} size={48} />} title={info.name} text={info.description}>
        {toggle.canManage && unlock.locked ? (
          <Stack align="center" gap={8}>
            <Button
              size="md"
              leftSection={<LockOpen size={16} />}
              loading={unlock.buying}
              disabled={unlock.price === null}
              onClick={unlock.openCheckout}
            >
              {unlock.priceLabel ? `Unlock for ${unlock.priceLabel}` : "Unlock"}
            </Button>
            <Text size="xs" c="dimmed" ta="center">
              One-time payment for this workspace. No subscription.
            </Text>
          </Stack>
        ) : toggle.canManage ? (
          <Button size="md" leftSection={<Power size={16} />} loading={toggle.saving} onClick={() => void toggle.toggle(true)}>
            Enable {info.navLabel}
          </Button>
        ) : (
          <Text size="sm" c="dimmed" ta="center">
            Ask a workspace admin to {unlock.locked ? "unlock" : "enable"} it in{" "}
            <Anchor component={Link} to={appsPath(info.tileId)} size="sm">
              Apps
            </Anchor>
            .
          </Text>
        )}
      </StartHero>

      {info.features.length > 0 && (
        <StartFeatures
          id={`${app}-gate-features`}
          title="What you get"
          columns={info.features.length % 3 === 0 ? 3 : 2}
          items={info.features.map((feature, index) => ({
            icon: FEATURE_ICONS[index % FEATURE_ICONS.length],
            title: feature.title,
            text: feature.body,
          }))}
        />
      )}

      {unlock.locked && unlock.price !== null && (
        <AppUnlockCheckout
          info={info}
          opened={unlock.checkoutOpen}
          price={unlock.price}
          currency={unlock.currency}
          busy={unlock.buying}
          canManage={toggle.canManage}
          onClose={unlock.closeCheckout}
          onConfirm={(request) => void unlock.buy(request)}
        />
      )}
    </StartScreen>
  );
}
