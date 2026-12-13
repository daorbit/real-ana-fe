import { Button } from "@mantine/core";
import { Plus } from "lucide-react";
import { AnimatePresence } from "framer-motion";
import { AppShell } from "@/app/AppShell";
import { PageHeader } from "@/shared/ui/Page";
import { RefreshButton } from "@/shared/ui/Refresh";
import { useTitle } from "@/shared/lib/useTitle";
import { DOCS_SLUGS } from "@/shared/lib/docsSlugs";
import { useWorkspace, usePermissions } from "@/features/workspace/context";
import { useWorkspaceApps } from "@/features/workspace/useWorkspaceApps";
import { QuantalogAppGate } from "@/features/integrations/components/quantalogApps/QuantalogAppGate";
import { useTargets } from "@/features/goals/hooks/useTargets";
import { useTargetEditor } from "@/features/goals/hooks/useTargetEditor";
import { useFeatureAllowance } from "@/features/billing/hooks/useFeatureAllowance";
import { TargetCard } from "@/features/goals/components/TargetCard";
import { TargetFormModal } from "@/features/goals/components/TargetFormModal";
import { GoalsHero } from "@/features/goals/components/GoalsHero";
import { GoalsEmpty } from "@/features/goals/components/GoalsEmpty";
import { GoalsSkeleton } from "@/features/goals/components/GoalsSkeleton";
import classes from "@/features/goals/components/Goals.module.css";

export default function Goals() {
  useTitle("Goals");
  const { active } = useWorkspace();
  const { canEdit } = usePermissions();
  const { goals: goalsOn } = useWorkspaceApps();
  const workspaceId = active?._id;
  const { targets, loading, refresh, refreshing, lastUpdated } = useTargets(goalsOn ? workspaceId : undefined);
  const editor = useTargetEditor(workspaceId);
  const hasTargets = goalsOn && targets.length > 0;
  const showStart = goalsOn && !loading && !hasTargets;
  const allowance = useFeatureAllowance("goalTargets", targets.length);
  const openNew = (preset: Parameters<typeof editor.openNew>[0] = null) => allowance.guard(() => editor.openNew(preset));

  return (
    <AppShell>
      <PageHeader
        title={showStart ? undefined : "Goals"}
        description={showStart ? undefined : "Monthly and quarterly targets that track themselves."}
        docsPath={DOCS_SLUGS.goals}
        actions={
          hasTargets ? (
            <>
              <RefreshButton onRefresh={refresh} refreshing={refreshing} lastUpdated={lastUpdated} />
              {canEdit && (
                <Button color="emerald" leftSection={<Plus size={15} />} onClick={() => openNew()}>
                  New goal
                </Button>
              )}
            </>
          ) : undefined
        }
      />

      {!goalsOn ? (
        <QuantalogAppGate app="goals" />
      ) : loading ? (
        <GoalsSkeleton />
      ) : !hasTargets ? (
        <GoalsEmpty canEdit={canEdit} onCreate={(preset) => openNew(preset ?? null)} />
      ) : (
        <>
          <GoalsHero targets={targets} />
          <div className={classes.sectionHead}>
            <h3 className={classes.sectionTitle}>All goals</h3>
            <span className={classes.sectionMeta}>
              {allowance.usage ? `${allowance.usage} goals on the ${allowance.plan} plan · ` : ""}Refreshes every 2 minutes
            </span>
          </div>
          <div className={classes.grid}>
            <AnimatePresence>
              {targets.map((t, i) => (
                <TargetCard
                  key={t.id}
                  target={t}
                  index={i}
                  canEdit={canEdit}
                  deleting={editor.deletingId === t.id}
                  onEdit={() => editor.openEdit(t)}
                  onDelete={() => editor.askDelete(t)}
                />
              ))}
            </AnimatePresence>
          </div>
        </>
      )}

      {workspaceId && goalsOn && (
        <TargetFormModal
          opened={editor.editing !== null}
          initial={editor.editing?.initial ?? null}
          editing={Boolean(editor.editing?.id)}
          saving={editor.saving}
          onClose={editor.close}
          onSubmit={editor.submit}
        />
      )}
    </AppShell>
  );
}
