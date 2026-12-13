import { useState } from "react";
import { useHotkeys } from "@mantine/hooks";
import { Search } from "lucide-react";
import type { SearchType } from "@/shared/types";
import { ToolbarIconButton } from "@/shared/ui/ToolbarIconButton";
import { PageFinderDialog } from "./PageFinderDialog";

export function PageFinder(props: {
  workspaceId: string;
  siteId: string;
  propertyUrl: string;
  days: number;
  type: SearchType;
  onOpen: (url: string) => void;
}) {
  const [opened, setOpened] = useState(false);

  useHotkeys([["/", () => setOpened(true)]]);

  return (
    <>
      <ToolbarIconButton icon={Search} label="Find a page (/)" size="sm" onClick={() => setOpened(true)} />
      <PageFinderDialog {...props} opened={opened} onClose={() => setOpened(false)} />
    </>
  );
}
