import { useState } from "react";
import { Button, TextInput } from "@mantine/core";
import { ShieldCheck } from "lucide-react";
import { useSetGoogleAnalyticsPropertyMutation } from "@/app/store";
import { cleanPropertyId, isPropertyId } from "@/features/integrations/lib/gaPropertyId";
import { errMessage, notify } from "@/shared/lib/notify";
import classes from "./GaPropertyForm.module.css";

interface Props {
  workspaceId: string;
  current?: string;
}

export function GaPropertyForm({ workspaceId, current }: Props) {
  const [save, { isLoading: saving }] = useSetGoogleAnalyticsPropertyMutation();
  const [value, setValue] = useState(current ?? "");
  const propertyId = cleanPropertyId(value);
  const valid = isPropertyId(propertyId);

  const submit = async () => {
    if (!valid) return;
    try {
      const result = await save({ workspaceId, propertyId }).unwrap();
      notify.success(`Connected ${result.propertyName}`);
    } catch (e) {
      notify.error(errMessage(e, "Quantalog couldn't read that property."));
    }
  };

  return (
    <form
      className={classes.card}
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <TextInput
        className={classes.field}
        classNames={{ input: classes.input, label: classes.label, description: classes.description }}
        label="GA4 property ID"
        description="In GA4, open Admin, then Property details."
        placeholder="123456789"
        inputMode="numeric"
        translate="no"
        size="md"
        value={value}
        onChange={(event) => setValue(event.currentTarget.value)}
      />
      <Button type="submit" size="md" leftSection={<ShieldCheck size={16} />} disabled={!valid} loading={saving}>
        {current && propertyId === current ? "Check again" : "Check access"}
      </Button>
    </form>
  );
}
