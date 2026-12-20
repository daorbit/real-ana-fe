import { useState } from "react";
import { Button } from "@mantine/core";
import { ImageIcon } from "lucide-react";
import { SettingsRow } from "@/features/auth/components/settings/SettingsRow";
import { MediaPickerModal } from "@/features/media/components/MediaPickerModal";
import type { BrandingForm } from "../hooks/useBrandingForm";
import classes from "./Branding.module.css";

export function LogoField({ form }: { form: BrandingForm }) {
  const { logoUrl, setLogoUrl, logoBroken, setLogoBroken, locked } = form;
  const [picking, setPicking] = useState(false);
  const showImage = Boolean(logoUrl) && !logoBroken;

  return (
    <SettingsRow
      label="Logo"
      hint={logoBroken ? "That image couldn't be loaded. Pick another one." : "A square image works best."}
      compact
    >
      <div className={classes.logo}>
        {logoUrl && (
          <Button variant="subtle" color="red" size="xs" radius="md" onClick={() => setLogoUrl("")} disabled={locked}>
            Remove
          </Button>
        )}
        <Button variant="default" size="xs" radius="md" onClick={() => setPicking(true)} disabled={locked}>
          {logoUrl ? "Change" : "Upload"}
        </Button>
        <span className={classes.logoThumb}>
          {showImage ? (
            <img src={logoUrl} alt="" className={classes.logoImg} onError={() => setLogoBroken(true)} />
          ) : (
            <ImageIcon size={19} strokeWidth={1.6} />
          )}
        </span>
      </div>

      <MediaPickerModal
        opened={picking}
        onClose={() => setPicking(false)}
        onPick={(asset) => setLogoUrl(asset.url)}
        kind="image"
        title="Choose a logo"
      />
    </SettingsRow>
  );
}
