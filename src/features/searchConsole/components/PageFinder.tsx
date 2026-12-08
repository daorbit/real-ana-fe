import { useState } from "react";
import { ActionIcon, Tooltip, UnstyledButton } from "@mantine/core";
import { useHotkeys } from "@mantine/hooks";
import { Search } from "lucide-react";
import type { SearchType } from "@/shared/types";
import { PageFinderDialog } from "./PageFinderDialog";

export function PageFinder({
  className,
  ...props
}: {
  workspaceId: string;
  siteId: string;
  propertyUrl: string;
  days: number;
  type: SearchType;
  onOpen: (url: string) => void;
  className?: string;
}) {
  const [opened, setOpened] = useState(false);

  useHotkeys([["/", () => setOpened(true)]]);

  const open = () => setOpened(true);

  return (
    <>
      <Tooltip label="Find a page  /" withArrow>
        {className ? (
          <UnstyledButton className={className} onClick={open} aria-label="Find a page">
            <Search size={15} />
          </UnstyledButton>
        ) : (
          <ActionIcon variant="default" size={36} radius="md" onClick={open} aria-label="Find a page">
            <Search size={16} />
          </ActionIcon>
        )}
      </Tooltip>
      <PageFinderDialog {...props} opened={opened} onClose={() => setOpened(false)} />
    </>
  );
}
