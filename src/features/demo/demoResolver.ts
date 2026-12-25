import {
  demoWorkspaces, demoSites, demoApiKeys, demoApiKeyUsage, demoShare, demoSeoReport,
  demoSeoHistory, demoSeoShare, demoSeoShareLinks, demoCrawl, demoVitals,
  demoCompetitors, demoInstallStatus, demoStats, demoUserFlow, DEMO_WORKSPACE_ID,
} from "@/features/demo/demoData";
import { demoDashboards, demoTargets } from "@/features/demo/demoDashboards";
import { demoAlerts } from "@/features/demo/demoAlerts";
import { demoPopups } from "@/features/demo/demoPopups";
import { demoFunnelOverview, demoSavedFunnels } from "@/features/demo/demoFunnels";
import { demoHeatmapPages, demoPageHeatmap } from "@/features/demo/demoHeatmap";
import { demoAccountActivity, demoAuditPage } from "@/features/demo/demoAudit";
import { demoMembersResponse } from "@/features/demo/demoWorkspace";
import { DEMO_HOME_LAYOUT } from "@/features/demo/demoHomeLayout";
import { demoLive } from "@/features/demo/demoStats";
import { demoHomeDay, demoHomeWeek } from "@/features/demo/demoHome";
import {
  demoOrbitAnswer, demoOrbitConversation, demoOrbitConversations, demoOrbitShortReply, demoOrbitStatus,
} from "@/features/demo/demoOrbit";
import type { AuditCategory } from "@/shared/types";

/**
 * Answer a dashboard request from the demo fixtures.
 *
 * The demo never reaches the server: this maps a request URL onto the generated
 * data in `demoData`, so browsing the product costs nothing and touches no real
 * account. Returns `undefined` for anything it does not recognise, which the
 * caller turns into an empty result rather than a network call — a demo session
 * should never be the reason a request goes out.
 */
export function resolveDemoRequest(url: string): unknown | undefined {
  // Strip the query string for matching, but keep it for the few endpoints
  // whose response depends on it (the stats range).
  const [path, search = ""] = url.split("?");
  const params = new URLSearchParams(search);

  // workspaces, sites, layout
  if (path === "/api/workspaces") return demoWorkspaces;
  if (/^\/api\/workspaces\/[^/]+$/.test(path)) return demoWorkspaces[0];
  if (/\/sites$/.test(path)) return demoSites;
  if (/\/sites\/[^/]+\/status$/.test(path)) return demoInstallStatus;
  if (/\/layout$/.test(path)) return { layout: DEMO_HOME_LAYOUT };

  // analytics
  if (/\/stats$/.test(path)) return demoStats(params.get("range") ?? "24h");
  // Served from the same fixture the stats payload uses, so the hero figure and
  // the live-pages panel agree with each other on a demo dashboard.
  if (/\/live$/.test(path)) return demoLive();
  if (/\/home\/day$/.test(path)) return demoHomeDay();
  if (/\/home\/week$/.test(path)) return demoHomeWeek();
  if (/\/retention$/.test(path)) return [];
  if (/\/funnel$/.test(path)) return { steps: [] };
  if (/\/funnels\/overview$/.test(path)) return demoFunnelOverview(params.get("range") ?? "7d");
  if (/\/funnels$/.test(path)) return demoSavedFunnels;
  if (/\/user-flow$/.test(path)) return demoUserFlow();
  if (/\/heatmap\/pages$/.test(path)) return demoHeatmapPages();
  if (/\/heatmap$/.test(path)) return demoPageHeatmap(params.get("path") ?? "/", params.get("device"));

  // keys, sharing
  if (/\/keys$/.test(path)) return demoApiKeys;
  if (/\/keys\/usage$/.test(path)) {
    const days = Number(params.get("days"));
    return demoApiKeyUsage(days === 7 || days === 90 ? days : 30);
  }
  if (/\/share$/.test(path)) {
    // The SEO report's share settings live under a report path; the workspace's
    // are at the top level. Same suffix, different shape.
    return /\/seo\/reports\//.test(path) ? demoSeoShare : demoShare;
  }

  // SEO
  if (/\/seo\/share-links$/.test(path)) return demoSeoShareLinks;
  if (/\/seo\/share-panels$/.test(path)) return { panels: demoSeoShare.panels };
  if (/\/seo\/latest$/.test(path)) return demoSeoReport;
  if (/\/seo\/reports$/.test(path)) return demoSeoHistory;
  if (/\/seo\/reports\/[^/]+$/.test(path)) return demoSeoReport;
  if (/\/seo\/crawl\/latest$/.test(path)) return demoCrawl;
  if (/\/seo\/vitals$/.test(path)) return demoVitals;
  if (/\/seo\/competitors$/.test(path)) return demoCompetitors;

  if (/\/dashboards$/.test(path)) return demoDashboards;
  if (/\/dashboards\/[^/]+$/.test(path)) {
    const id = path.split("/").pop();
    return demoDashboards.find((d) => d.id === id) ?? demoDashboards[0];
  }
  if (/\/targets$/.test(path)) return demoTargets();
  if (/\/alerts$/.test(path)) return demoAlerts();
  if (/\/popups$/.test(path)) return demoPopups();
  if (/\/embeds$/.test(path)) return [];
  if (/\/members$/.test(path)) return demoMembersResponse();

  if (/\/orbit\/status$/.test(path)) return demoOrbitStatus();
  if (/\/orbit\/conversations$/.test(path)) return demoOrbitConversations();
  if (/\/orbit\/conversations\/[^/]+$/.test(path)) return demoOrbitConversation(path.split("/").pop() ?? "");

  if (/\/audit$/.test(path)) return demoAuditPage((params.get("category") as AuditCategory | null) ?? null);
  if (path === "/api/auth/activity") return demoAccountActivity();

  // admin
  // The demo account is a plain user, so these are never reached in practice.
  if (path.startsWith("/api/admin")) return { users: [], total: 0 };

  return undefined;
}

export function resolveDemoWrite(url: string, body: unknown): unknown | undefined {
  const path = url.split("?")[0];
  if (/\/orbit\/ask$/.test(path)) return demoOrbitAnswer(body);
  if (/\/orbit\/(explain|search)$/.test(path)) return demoOrbitShortReply();
  return undefined;
}

/** Exported for tests and for the workspace bootstrap to agree on the id. */
export { DEMO_WORKSPACE_ID };
