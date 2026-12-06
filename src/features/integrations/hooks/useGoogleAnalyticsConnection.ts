import { useMemo } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import { useDisconnectGoogleAnalyticsMutation, useGetGoogleAnalyticsStatusQuery } from "@/app/store";
import { GA_APP_ID } from "@/features/googleAnalytics/gaApp";
import { confirmDelete, errMessage, notify } from "@/shared/lib/notify";
import type { GoogleAnalyticsStatus } from "@/shared/types";
import { CATEGORY_TITLE } from "../lib/catalog";
import { tileState, type Searchable } from "../lib/filter";
import type { IntegrationTile } from "../types";

function toTile(status: GoogleAnalyticsStatus): IntegrationTile {
  const connection = status.connection;
  const active = Boolean(status.connected && connection?.propertyId);
  return {
    kind: "google-analytics",
    id: GA_APP_ID,
    name: "Google Analytics",
    category: "analytics",
    description: "Your GA4 users, sessions, channels and key events, on their own page and as widgets.",
    connected: status.connected,
    enabled: active,
    account: active ? `${connection?.propertyName || "GA4"} · ${connection?.propertyId}` : undefined,
  };
}

export function useGoogleAnalyticsConnection(workspaceId: string | null) {
  const query = useGetGoogleAnalyticsStatusQuery(workspaceId ?? skipToken);
  const status = query.currentData;
  const [disconnectMutation, disconnectState] = useDisconnectGoogleAnalyticsMutation();

  const tile = useMemo(() => (status?.configured ? toTile(status) : null), [status]);
  const entry = useMemo<Searchable | null>(
    () =>
      tile
        ? { name: tile.name, description: tile.description, group: CATEGORY_TITLE.analytics, state: tileState(tile) }
        : null,
    [tile],
  );

  const disconnect = (onDone: () => void) => {
    if (!workspaceId) return;
    confirmDelete({
      title: "Disconnect Google Analytics?",
      body: "Google Analytics widgets stop showing data for everyone in this workspace, and the saved GA4 numbers are deleted. Your widgets stay on the page, and you can reconnect at any time.",
      confirmLabel: "Disconnect",
      onConfirm: async () => {
        try {
          await disconnectMutation(workspaceId).unwrap();
          notify.success("Google Analytics disconnected");
          onDone();
        } catch (e) {
          notify.error(errMessage(e, "Could not disconnect Google Analytics."));
        }
      },
    });
  };

  return {
    status,
    tile,
    entry,
    loading: query.isLoading,
    busy: query.isFetching || disconnectState.isLoading,
    disconnect,
  };
}
