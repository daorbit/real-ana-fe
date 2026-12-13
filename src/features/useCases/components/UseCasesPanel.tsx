import { useEffect, useState } from "react";
import { Button, Group, Text } from "@mantine/core";
import type { UseCaseId } from "@/shared/types";
import { notify } from "@/shared/lib/notify";
import { useWorkspaceSetup } from "@/features/useCases/hooks/useWorkspaceSetup";
import { UseCaseList } from "./UseCaseList";
import classes from "./UseCases.module.css";

export function UseCasesPanel() {
  const setup = useWorkspaceSetup();
  const [draft, setDraft] = useState<UseCaseId[]>(setup.useCases);

  useEffect(() => setDraft(setup.useCases), [setup.useCases]);

  const changed = draft.join() !== setup.useCases.join();

  const save = async () => {
    if (await setup.saveUseCases(draft)) notify.success("Use cases saved.");
  };

  return (
    <div className={classes.panel}>
      <UseCaseList value={draft} onChange={setDraft} disabled={!setup.canChooseUseCases} />
      {setup.canChooseUseCases ? (
        <Group gap="sm">
          <Button onClick={() => void save()} loading={setup.saving} disabled={!changed}>
            Save
          </Button>
        </Group>
      ) : (
        <Text size="sm" c="dimmed">
          Only workspace admins can change these.
        </Text>
      )}
    </div>
  );
}
