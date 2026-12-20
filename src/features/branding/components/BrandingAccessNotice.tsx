import { Button } from "@mantine/core";
import { Link } from "react-router-dom";
import { SettingsRow, SettingsRows } from "@/features/auth/components/settings/SettingsRow";
import type { BrandingForm } from "../hooks/useBrandingForm";
import classes from "./Branding.module.css";

export function BrandingAccessNotice({ form }: { form: BrandingForm }) {
  const { data, editable, canAdmin, demo, defaultName } = form;
  if (!data) return null;

  if (demo) {
    return <p className={classes.note}>This is sample branding. Turn off demo data to change your own.</p>;
  }

  if (!editable) {
    return (
      <SettingsRows>
        <SettingsRow
          label="Use your own brand with Pro"
          hint={`Your forms and payment windows show ${defaultName}'s name and logo for now.`}
          compact
        >
          <Button component={Link} to="/app/billing" size="xs" radius="md">
            See plans
          </Button>
        </SettingsRow>
      </SettingsRows>
    );
  }

  if (!canAdmin) {
    return <p className={classes.note}>Only a workspace admin can change branding.</p>;
  }

  return null;
}
