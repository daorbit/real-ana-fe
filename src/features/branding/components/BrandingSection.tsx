import { Palette } from "lucide-react";
import { EmptyState } from "@/shared/ui/EmptyState";
import { ErrorState } from "@/shared/ui/ErrorState";
import { BrandingSkeleton } from "@/shared/ui/Skeletons";
import { useWorkspace } from "@/features/workspace/context";
import { SaveBar } from "@/features/auth/components/settings/SaveBar";
import { SaveBarSpacer, SettingsStack } from "@/features/auth/components/settings/SettingsCard";
import { useReportDirty, type DirtyReporter } from "@/features/settings/hooks/useReportDirty";
import { useBrandingForm } from "../hooks/useBrandingForm";
import { BrandingAccessNotice } from "./BrandingAccessNotice";
import { IdentitySection } from "./IdentitySection";
import { CreditsSection } from "./CreditsSection";

export default function BrandingSection({ onDirtyChange }: { onDirtyChange: DirtyReporter }) {
  const { active } = useWorkspace();
  const form = useBrandingForm(active?._id ?? "");
  useReportDirty(form.dirty, onDirtyChange);

  if (!active) {
    return (
      <EmptyState
        icon={Palette}
        title="No workspace selected"
        description="Choose a workspace from the switcher to set how its forms and payment windows are branded."
        action={{ label: "Go to workspaces", to: "/app/workspaces" }}
      />
    );
  }

  if (form.isLoading) return <BrandingSkeleton />;

  if (form.loadFailed) {
    return (
      <ErrorState title="Couldn't load branding" onRetry={() => void form.retry()} retrying={form.retrying} />
    );
  }

  return (
    <form onSubmit={form.submit}>
      <SettingsStack>
        <BrandingAccessNotice form={form} />
        <IdentitySection form={form} />
        <CreditsSection form={form} />
        {form.dirty && <SaveBarSpacer />}
      </SettingsStack>

      {form.dirty && <SaveBar saving={form.saving} onDiscard={form.reset} />}
    </form>
  );
}
