import { connectPath, type SourceId } from "@/features/connectData/lib/sources";
import { GOOGLE_ANALYTICS_URL, SEARCH_CONSOLE_URL } from "@/features/integrations/lib/serviceAccountSteps";

type Guide = { subject: string; steps: string[] };

const GOOGLE_GUIDES: Record<Exclude<SourceId, "script">, Guide> = {
  "google-analytics": {
    subject: "Connect Google Analytics to Quantalog",
    steps: [
      `Open Google Analytics: ${GOOGLE_ANALYTICS_URL}`,
      "Go to Admin, then Property access management, and add the email above as a Viewer.",
      "Copy your property ID from Admin, then Property details.",
    ],
  },
  "search-console": {
    subject: "Connect Search Console to Quantalog",
    steps: [
      `Open Search Console: ${SEARCH_CONSOLE_URL}`,
      "Go to Settings, then Users and permissions, and add the email above as a Restricted user.",
    ],
  },
};

function mailto(to: string, subject: string, lines: string[]): string {
  return `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
}

function finishLine(source: SourceId): string {
  return `Finish here: ${window.location.origin}${connectPath(source)}`;
}

export function googleStepsHref(source: Exclude<SourceId, "script">, to: string, googleEmail: string): string {
  const { subject, steps } = GOOGLE_GUIDES[source];
  return mailto(to, subject, [
    `Quantalog's Google email: ${googleEmail}`,
    "",
    ...steps.map((step, index) => `${index + 1}. ${step}`),
    "",
    finishLine(source),
  ]);
}

export function scriptStepsHref(to: string, domain: string, placement: string, snippet: string): string {
  return mailto(to, `Add the Quantalog script to ${domain}`, [placement, "", snippet, "", finishLine("script")]);
}
