import { Link } from "react-router-dom";
import { Button } from "@mantine/core";
import { SourceLogo } from "@/features/connectData/components/SourceLogo";
import type { SourceStatus } from "@/features/connectData/hooks/useSourceStatus";
import { connectPath, type SourceId } from "@/features/connectData/lib/sources";
import { useCanConnect } from "./useCanConnect";
import classes from "./sourceHome.module.css";

const COPY: Record<SourceId, { text: string; label: string }> = {
  "google-analytics": { text: "See what visitors do after the click", label: "Connect Google Analytics" },
  "search-console": { text: "See which Google searches bring them in", label: "Connect Search Console" },
  script: { text: "See who is on your site right now", label: "Add the script" },
};

export function AddSourceRow({ status }: { status: SourceStatus }) {
  const canConnect = useCanConnect();
  const shown: Record<SourceId, boolean> = {
    "google-analytics": status.showsGa,
    "search-console": status.showsSearch,
    script: status.connected.has("script"),
  };
  const next = status.offered.find(({ id }) => !shown[id] && canConnect(id));
  if (!next) return null;

  const { text, label } = COPY[next.id];
  return (
    <div className={classes.add}>
      <SourceLogo source={next.id} size={24} />
      <span className={classes.addText}>{text}</span>
      <Button component={Link} to={connectPath(next.id)} variant="default">
        {label}
      </Button>
    </div>
  );
}
