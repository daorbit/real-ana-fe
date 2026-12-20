import { TextInput } from "@mantine/core";
import type { BrandingForm } from "../hooks/useBrandingForm";
import { AccentField } from "./AccentField";
import { SettingsRow, SettingsRows } from "@/features/auth/components/settings/SettingsRow";
import { LogoField } from "./LogoField";

export function IdentitySection({ form }: { form: BrandingForm }) {
  const { name, setName, locked, defaultName } = form;

  return (
    <SettingsRows>
      <LogoField form={form} />
      <SettingsRow
        label="Business name"
        htmlFor="brand-name"
        hint="Shown on your forms and payment window."
      >
        <TextInput
          id="brand-name"
          placeholder={defaultName}
          value={name}
          onChange={(e) => setName(e.currentTarget.value)}
          disabled={locked}
          maxLength={60}
        />
      </SettingsRow>
      <SettingsRow
        label="Brand colour"
        htmlFor="brand-colour"
        hint="Used on the payment window."
        compact
      >
        <AccentField form={form} id="brand-colour" />
      </SettingsRow>
    </SettingsRows>
  );
}
