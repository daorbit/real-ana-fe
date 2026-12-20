import { useState } from "react";
import { Avatar, Button, Menu } from "@mantine/core";
import { ChevronDown, ImageUp, SmilePlus, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { MediaPickerModal } from "@/features/media/components/MediaPickerModal";
import { AvatarPresetPicker } from "@/shared/ui/AvatarPresetPicker";
import type { ProfileForm } from "./useProfileForm";
import classes from "./Profile.module.css";

const ICON = { size: 15, strokeWidth: 1.75 } as const;

export function PhotoRow({ form }: { form: ProfileForm }) {
  const { t } = useTranslation();
  const {
    user,
    avatarBusy,
    avatarUrl,
    avatarBroken,
    setAvatarBroken,
    firstName,
    lastName,
    pickAvatarFromLibrary,
    setCropFile,
    clearAvatar,
  } = form;
  const [picking, setPicking] = useState(false);
  const [presetOpen, setPresetOpen] = useState(false);

  if (!user) return null;

  const fullName = `${firstName} ${lastName}`.trim() || user.name;

  return (
    <div className={classes.identity}>
      <Avatar
        src={avatarBroken ? null : avatarUrl || null}
        radius="xl"
        size={64}
        className={classes.avatar}
        imageProps={{
          onError: () => setAvatarBroken(true),
          referrerPolicy: "no-referrer",
        }}
      >
        {fullName.slice(0, 2).toUpperCase()}
      </Avatar>

      <div className={classes.identityText}>
        <div className={classes.name}>{fullName}</div>
        <div className={classes.email}>{user.email}</div>
      </div>

      <AvatarPresetPicker
        opened={presetOpen}
        onClose={() => setPresetOpen(false)}
        onPick={(src) => {
          setPresetOpen(false);
          void pickAvatarFromLibrary(src, "avatar");
        }}
      >
        <div>
          <Menu position="bottom-end" radius="md" width={200}>
            <Menu.Target>
              <Button
                size="sm"
                radius="md"
                variant="default"
                loading={avatarBusy}
                rightSection={<ChevronDown {...ICON} />}
              >
                {t("settings.photoChange", "Change photo")}
              </Button>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Item leftSection={<ImageUp {...ICON} />} onClick={() => setPicking(true)}>
                {t("settings.avatarUpload")}
              </Menu.Item>
              <Menu.Item leftSection={<SmilePlus {...ICON} />} onClick={() => setPresetOpen(true)}>
                {t("settings.avatarPreset", "Choose an avatar")}
              </Menu.Item>
              {avatarUrl && (
                <Menu.Item color="red" leftSection={<Trash2 {...ICON} />} onClick={() => void clearAvatar()}>
                  {t("settings.avatarRemove")}
                </Menu.Item>
              )}
            </Menu.Dropdown>
          </Menu>
        </div>
      </AvatarPresetPicker>

      <MediaPickerModal
        opened={picking}
        onClose={() => setPicking(false)}
        onPick={(asset) => void pickAvatarFromLibrary(asset.url, asset.name)}
        onUploadFile={setCropFile}
        kind="image"
        title={t("settings.avatarPickerTitle", "Choose a profile photo")}
      />
    </div>
  );
}
