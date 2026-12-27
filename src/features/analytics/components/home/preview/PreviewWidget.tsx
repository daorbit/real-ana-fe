import type { ReactNode } from "react";
import { useCanConnect } from "@/features/analytics/components/home/sources/useCanConnect";
import { ConnectDataButton } from "@/features/connectData/components/ConnectDataButton";
import { ConnectSourceButton } from "@/features/connectData/components/ConnectSourceButton";
import type { SourceId } from "@/features/connectData/lib/sources";
import { usePermissions } from "@/features/workspace/context";
import { BlurredSample } from "@/shared/ui/BlurredSample";
import classes from "./preview.module.css";

type Props = { title: string; message: string; source?: SourceId; children: ReactNode };

export function PreviewWidget({ title, message, source, children }: Props) {
  const { canEdit } = usePermissions();
  const canConnect = useCanConnect();

  return (
    <div className={classes.widget}>
      <div className={classes.head}>
        <div className={classes.words}>
          <h2>{title}</h2>
          <p>{message}</p>
        </div>
        {source ? canConnect(source) && <ConnectSourceButton source={source} /> : canEdit && <ConnectDataButton />}
      </div>
      <BlurredSample>{children}</BlurredSample>
    </div>
  );
}
