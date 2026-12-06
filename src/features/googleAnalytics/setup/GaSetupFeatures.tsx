import { Activity, ChartLine, LayoutDashboard, Route, type LucideIcon } from "lucide-react";
import classes from "@/features/googleAnalytics/setup/gaSetup.module.css";

const FEATURES: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: ChartLine, title: "Key metrics", text: "Users, sessions, views, engagement and key events against the previous period." },
  { icon: Route, title: "Where visits come from", text: "Channels, sources, pages, cities and devices, ranked." },
  { icon: Activity, title: "Live visitors", text: "Who is on your site right now and what they're reading." },
  { icon: LayoutDashboard, title: "Your own board", text: "Drag, resize and pick charts or tables for each widget." },
];

export function GaSetupFeatures() {
  return (
    <section className={classes.features} aria-label="What you get">
      {FEATURES.map((feature) => (
        <div key={feature.title} className={classes.feature}>
          <feature.icon size={18} className={classes.featureIcon} />
          <span className={classes.featureTitle}>{feature.title}</span>
          <span className={classes.featureText}>{feature.text}</span>
        </div>
      ))}
    </section>
  );
}
