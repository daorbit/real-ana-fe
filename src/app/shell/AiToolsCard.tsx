import { lazy, Suspense, useState } from "react";
import { Tooltip, UnstyledButton } from "@mantine/core";
import { appLogoUrl } from "@/shared/lib/appLogo";
import classes from "./AiToolsCard.module.css";

const AiToolsLauncher = lazy(() => import("@/features/integrations/components/assistants/AiToolsLauncher"));

const MARKS = ["claude.svg", "openai-chatgpt.svg", "gemini.svg"];
const LABEL = "Connect AI tools";

function Mark({ file }: { file: string }) {
  return <img src={appLogoUrl(file)} width={22} height={22} alt="" className={classes.mark} />;
}

export function AiToolsCard({ collapsed }: { collapsed: boolean }) {
  const [open, setOpen] = useState(false);

  const button = collapsed ? (
    <UnstyledButton className={classes.card} data-collapsed onClick={() => setOpen(true)} aria-label={LABEL}>
      <Mark file={MARKS[0]} />
    </UnstyledButton>
  ) : (
    <UnstyledButton className={classes.card} onClick={() => setOpen(true)}>
      <span className={classes.marks} aria-hidden>
        {MARKS.map((file) => (
          <Mark key={file} file={file} />
        ))}
      </span>
      <span className={classes.label}>{LABEL}</span>
    </UnstyledButton>
  );

  return (
    <>
      {collapsed ? (
        <Tooltip label={LABEL} position="right" withArrow openDelay={200}>
          {button}
        </Tooltip>
      ) : (
        button
      )}
      {open && (
        <Suspense fallback={null}>
          <AiToolsLauncher onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
