import { useState } from "react";
import { Button, TextInput } from "@mantine/core";
import { ShieldCheck } from "lucide-react";
import { useSetGoogleAnalyticsPropertyMutation } from "@/app/store";
import { errMessage, notify } from "@/shared/lib/notify";
import classes from "../searchConsole/SearchConsole.module.css";

const PROPERTY_ID = /^\d{4,20}$/;

interface Props {
  workspaceId: string;
  current?: string;
}

export function GaPropertyForm({ workspaceId, current }: Props) {
  const [save, { isLoading: saving }] = useSetGoogleAnalyticsPropertyMutation();
  const [value, setValue] = useState(current ?? "");
  const propertyId = value.trim().replace(/^properties\//, "");
  const valid = PROPERTY_ID.test(propertyId);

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
      className={classes.chooserRow}
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <TextInput
        className={classes.select}
        label="GA4 property ID"
        placeholder="123456789"
        inputMode="numeric"
        translate="no"
        value={value}
        onChange={(event) => setValue(event.currentTarget.value)}
      />
      <Button
        type="submit"
        leftSection={<ShieldCheck size={15} />}
        disabled={!valid || propertyId === current}
        loading={saving}
      >
        Check access
      </Button>
    </form>
  );
}
