import { Switch } from "@mantine/core";
import { SettingsRow, SettingsRows } from "@/features/auth/components/settings/SettingsRow";
import type { BrandingForm } from "../hooks/useBrandingForm";

export function CreditsSection({ form }: { form: BrandingForm }) {
  const {
    showPoweredBy,
    setShowPoweredBy,
    watermarkAiImages,
    setWatermarkAiImages,
    poweredByLabel,
    locked,
    defaultName,
  } = form;

  return (
    <SettingsRows title={`${defaultName} credits`}>
      <SettingsRow label={`"${poweredByLabel}" footer`} hint="Under public forms and in emails to respondents." compact>
        <Switch
          size="md"
          aria-label="Show powered-by footer"
          checked={showPoweredBy}
          onChange={(e) => setShowPoweredBy(e.currentTarget.checked)}
          disabled={locked}
        />
      </SettingsRow>
      <SettingsRow label="AI image watermark" hint="Marks images Orbit AI makes for you." compact>
        <Switch
          size="md"
          aria-label="Watermark AI images"
          checked={watermarkAiImages}
          onChange={(e) => setWatermarkAiImages(e.currentTarget.checked)}
          disabled={locked}
        />
      </SettingsRow>
    </SettingsRows>
  );
}
