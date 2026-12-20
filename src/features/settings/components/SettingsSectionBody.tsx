import { lazy, Suspense, type ReactNode } from "react";
import { AppearanceSection } from "@/features/auth/components/AppearanceSection";
import { NotificationsPanel } from "@/features/auth/components/settings/NotificationsPanel";
import { ProfileSection } from "@/features/auth/components/settings/ProfileSection";
import { SecuritySection } from "@/features/auth/components/settings/SecuritySection";
import { SidebarPanel } from "@/features/auth/components/settings/sidebar/SidebarPanel";
import type { SettingsSection, SettingsSectionId } from "@/features/auth/components/settings/settingsSections";
import { UseCasesPanel } from "@/features/useCases/components/UseCasesPanel";
import { MembersSkeleton } from "@/features/workspace/components/members/MembersSkeleton";
import { BrandingSkeleton } from "@/shared/ui/Skeletons";
import type { DirtyReporter } from "../hooks/useReportDirty";
import { HelpSection } from "./HelpSection";
import { SettingsSectionHeader } from "./SettingsSectionHeader";

const MembersSection = lazy(() => import("@/features/workspace/components/members/MembersSection"));
const BrandingSection = lazy(() => import("@/features/branding/components/BrandingSection"));

function panelFor(id: Exclude<SettingsSectionId, "members">, onDirtyChange: DirtyReporter): ReactNode {
  switch (id) {
    case "profile":
      return <ProfileSection onDirtyChange={onDirtyChange} />;
    case "security":
      return <SecuritySection />;
    case "notifications":
      return <NotificationsPanel />;
    case "appearance":
      return <AppearanceSection bare />;
    case "branding":
      return (
        <Suspense fallback={<BrandingSkeleton />}>
          <BrandingSection onDirtyChange={onDirtyChange} />
        </Suspense>
      );
    case "sidebar":
      return <SidebarPanel />;
    case "useCases":
      return <UseCasesPanel />;
    case "help":
      return <HelpSection />;
  }
}

export function SettingsSectionBody({
  section,
  onDirtyChange,
}: {
  section: SettingsSection;
  onDirtyChange: DirtyReporter;
}) {
  if (section.id === "members") {
    return (
      <Suspense fallback={<MembersSkeleton />}>
        <MembersSection section={section} />
      </Suspense>
    );
  }

  return (
    <>
      <SettingsSectionHeader section={section} />
      {panelFor(section.id, onDirtyChange)}
    </>
  );
}
