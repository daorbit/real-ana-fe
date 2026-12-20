import { useMemo, useState } from "react";
import { Button } from "@mantine/core";
import { ScrollText, UserPlus, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { useGetMembersQuery } from "@/app/store";
import type { SettingsSection } from "@/features/auth/components/settings/settingsSections";
import { SettingsSectionHeader } from "@/features/settings/components/SettingsSectionHeader";
import { EmptyState } from "@/shared/ui/EmptyState";
import { useWorkspace, usePermissions } from "@/features/workspace/context";
import { useDemo } from "@/features/demo/context";
import { demoMembersResponse } from "@/features/demo/demoWorkspace";
import { useMemberActions } from "../../hooks/useMemberActions";
import { grantableRoles } from "./roles";
import { MembersTable } from "./MembersTable";
import { InviteModal } from "./InviteModal";
import { MembersSkeleton } from "./MembersSkeleton";

export default function MembersSection({ section }: { section: SettingsSection }) {
  const { active } = useWorkspace();
  const perms = usePermissions();
  const { demo } = useDemo();
  const canAdmin = perms.canAdmin && !demo;
  const { data: queried, isLoading: queryLoading } = useGetMembersQuery(active?._id ?? "", {
    skip: !active || demo,
  });
  const sample = useMemo(() => (demo ? demoMembersResponse() : null), [demo]);
  const data = sample ?? queried;
  const isLoading = sample ? false : queryLoading;
  const { invite, inviting, changeRole, remove, revoke } = useMemberActions(active);
  const [inviteOpen, setInviteOpen] = useState(false);

  if (!active) {
    return (
      <EmptyState
        icon={Users}
        title="No workspace selected"
        description="Choose a workspace from the switcher to see who has access and invite teammates."
        action={{ label: "Go to workspaces", to: "/app/workspaces" }}
      />
    );
  }

  const myRole = data?.role ?? active.role ?? "viewer";

  return (
    <>
      <SettingsSectionHeader
        section={section}
        actions={
          <>
            {perms.canAdmin && (
              <Button
                component={Link}
                to="/app/audit-log"
                variant="default"
                radius="md"
                leftSection={<ScrollText size={15} />}
              >
                Audit log
              </Button>
            )}
            {canAdmin && (
              <Button radius="md" leftSection={<UserPlus size={15} />} onClick={() => setInviteOpen(true)}>
                Invite
              </Button>
            )}
          </>
        }
      />

      {isLoading ? (
        <MembersSkeleton />
      ) : (
        <MembersTable
          key={active._id}
          members={data?.members ?? []}
          invites={data?.invites ?? []}
          myRole={myRole}
          canAdmin={canAdmin}
          onRoleChange={changeRole}
          onRemove={(m) => remove(m.id, m.name || m.email, m.isSelf)}
          onWithdraw={revoke}
          onInvite={() => setInviteOpen(true)}
        />
      )}

      <InviteModal
        opened={inviteOpen}
        workspaceName={active.name}
        roles={grantableRoles(myRole)}
        sending={inviting}
        onClose={() => setInviteOpen(false)}
        onSend={invite}
      />
    </>
  );
}
