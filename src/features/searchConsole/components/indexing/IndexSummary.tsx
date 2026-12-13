import { compact } from "@/shared/lib";
import type { IndexCounts } from "../../indexing";
import layout from "../searchConsole.module.css";

function pagesText(n: number) {
  return `${compact(n)} page${n === 1 ? "" : "s"}`;
}

export function IndexSummary({
  propertyUrl,
  counts,
  sitemapPages,
}: {
  propertyUrl: string;
  counts: IndexCounts;
  sitemapPages: number;
}) {
  const reportUrl = `https://search.google.com/search-console/index?resource_id=${encodeURIComponent(propertyUrl)}`;

  return (
    <>
      {counts.checked > 0 ? (
        <>
          <b>{compact(counts.indexed)}</b> of the <b>{pagesText(counts.checked)}</b> checked{" "}
          {counts.checked === 1 ? "is" : "are"} on Google.
        </>
      ) : (
        <>
          Found <b>{pagesText(counts.all)}</b> to check with Google.
        </>
      )}{" "}
      {sitemapPages > 0
        ? `Pages come from your sitemap (${pagesText(sitemapPages)}) and Google results.`
        : "No sitemap found, so pages come from Google results."}{" "}
      Full report in{" "}
      <a href={reportUrl} target="_blank" rel="noopener noreferrer" className={layout.learnMore}>
        Search Console
      </a>
      .
    </>
  );
}
