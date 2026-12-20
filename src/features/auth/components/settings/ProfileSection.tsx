import { LazyAvatarCropper } from "@/shared/ui/LazyAvatarCropper";
import { useReportDirty, type DirtyReporter } from "@/features/settings/hooks/useReportDirty";
import { DateTimeFields } from "./DateTimeFields";
import { PhotoRow } from "./PhotoRow";
import { ProfileFields } from "./ProfileFields";
import { SaveBar } from "./SaveBar";
import { SaveBarSpacer, SettingsStack } from "./SettingsCard";
import { useProfileForm } from "./useProfileForm";

export function ProfileSection({ onDirtyChange }: { onDirtyChange: DirtyReporter }) {
  const form = useProfileForm();
  const { user, cropFile, setCropFile, avatarBusy, saving, dirty, seedFromUser, submit, saveCrop } = form;
  useReportDirty(dirty, onDirtyChange);

  if (!user) return null;

  return (
    <>
      <form onSubmit={submit}>
        <SettingsStack>
          <PhotoRow form={form} />
          <ProfileFields form={form} />
          <DateTimeFields form={form} />
          {dirty && <SaveBarSpacer />}
        </SettingsStack>
        {dirty && <SaveBar saving={saving} onDiscard={seedFromUser} />}
      </form>

      <LazyAvatarCropper
        file={cropFile}
        busy={avatarBusy}
        onCancel={() => setCropFile(null)}
        onConfirm={(cropped) => void saveCrop(cropped)}
      />
    </>
  );
}
