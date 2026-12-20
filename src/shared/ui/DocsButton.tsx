import { useEffect, useState, useSyncExternalStore } from "react";
import { ActionIcon, Tooltip } from "@mantine/core";
import { BookOpen } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { DocsSlug } from "@/shared/lib/docsSlugs";
import { DocsDrawer } from "@/shared/ui/DocsDrawer";

let current: { id: number; path: DocsSlug } | null = null;
let nextId = 0;
const listeners = new Set<() => void>();

function setCurrent(value: typeof current) {
  current = value;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function useCurrentDocsPath(): DocsSlug | null {
  return useSyncExternalStore(subscribe, () => current?.path ?? null);
}

export function useRegisterDocsPath(path?: DocsSlug) {
  useEffect(() => {
    if (!path) return;
    const id = ++nextId;
    setCurrent({ id, path });
    return () => {
      if (current?.id === id) setCurrent(null);
    };
  }, [path]);
}

export function DocsButton({ path, register = true }: { path?: DocsSlug; register?: boolean }) {
  const { t } = useTranslation();
  const [opened, setOpened] = useState(false);
  const label = t("nav.documentation");
  useRegisterDocsPath(register ? path : undefined);

  if (!path) return null;

  return (
    <>
      <Tooltip label={label} withArrow>
        <ActionIcon
          variant="default"
          size="lg"
          radius="md"
          aria-label={label}
          className="docs-button"
          onClick={() => setOpened(true)}
        >
          <BookOpen size={17} />
        </ActionIcon>
      </Tooltip>
      <DocsDrawer path={path} opened={opened} onClose={() => setOpened(false)} />
    </>
  );
}

export function HeaderDocsButton() {
  const { t } = useTranslation();
  const path = useCurrentDocsPath();
  const [opened, setOpened] = useState(false);
  if (path === null) return null;
  const label = t("nav.documentation");

  return (
    <>
      <ActionIcon variant="subtle" color="gray" size="lg" radius="md" aria-label={label} onClick={() => setOpened(true)}>
        <BookOpen size={18} />
      </ActionIcon>
      <DocsDrawer path={path} opened={opened} onClose={() => setOpened(false)} />
    </>
  );
}
