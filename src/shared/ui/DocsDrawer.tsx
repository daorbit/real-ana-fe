import { useState } from "react";
import { ActionIcon, Drawer, Tooltip, useComputedColorScheme } from "@mantine/core";
import { BookOpen, ExternalLink, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SwitchVisual } from "@/shared/ui/SwitchOverlay";
import { docsUrl, embeddedDocsUrl, type DocsSlug } from "@/shared/lib/docsSlugs";
import frame from "@/shared/ui/EmbeddedAppFrame.module.css";
import classes from "@/shared/ui/DocsDrawer.module.css";

export function DocsDrawer({ path, opened, onClose }: { path: DocsSlug; opened: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const scheme = useComputedColorScheme("light");
  const src = embeddedDocsUrl(path, scheme);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const label = t("nav.documentation");

  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      position="right"
      size={760}
      padding={0}
      withCloseButton={false}
      classNames={{ content: classes.content, body: classes.body }}
    >
      <div className={classes.bar}>
        <BookOpen size={17} className={classes.barIcon} />
        <span className={classes.title}>{label}</span>
        <Tooltip label="Open in a new tab" withArrow>
          <ActionIcon
            component="a"
            href={docsUrl(path)}
            target="_blank"
            rel="noreferrer"
            variant="subtle"
            color="gray"
            size="lg"
            aria-label="Open in a new tab"
          >
            <ExternalLink size={16} />
          </ActionIcon>
        </Tooltip>
        <ActionIcon variant="subtle" color="gray" size="lg" onClick={onClose} aria-label="Close">
          <X size={18} />
        </ActionIcon>
      </div>
      <div className={classes.frameArea}>
        <div className={frame.wrap}>
          <iframe key={src} src={src} title={label} className={frame.frame} onLoad={() => setLoadedSrc(src)} />
          <div className={frame.loader} data-ready={loadedSrc === src || undefined} aria-hidden>
            <SwitchVisual inline loop />
          </div>
        </div>
      </div>
    </Drawer>
  );
}
