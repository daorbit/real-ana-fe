import { FileText, Gauge, Heading, ShieldCheck } from "lucide-react";
import { StartFeatures } from "@/shared/ui/start/StartScreen";

const AREAS = [
  {
    icon: Gauge,
    title: "SEO score and Lighthouse",
    text: "One score out of 100, plus real Lighthouse results for speed, accessibility and best practices.",
  },
  {
    icon: FileText,
    title: "How you look on Google",
    text: "Your title, description and social cards, the way searchers and sharers see them.",
  },
  {
    icon: Heading,
    title: "Content and headings",
    text: "Heading structure, word count and images missing alt text.",
  },
  {
    icon: ShieldCheck,
    title: "Technical checks",
    text: "HTTPS, robots.txt, sitemap, canonical tags, structured data and broken links.",
  },
];

export function SeoReportFeatures() {
  return (
    <StartFeatures
      id="seo-start-features"
      title="What's in every report"
      sub="Each area is scored, with a plain-English fix for anything that's off."
      items={AREAS}
    />
  );
}
