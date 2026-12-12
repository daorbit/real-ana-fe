import { useState } from "react";
import { Button, TextInput } from "@mantine/core";
import { useSearchUpgrade } from "../../useSearchEntitlements";
import classes from "./keywords.module.css";

export function KeywordAddForm({
  count,
  limit,
  saving,
  onAdd,
}: {
  count: number;
  limit: number;
  saving: boolean;
  onAdd: (text: string) => Promise<boolean>;
}) {
  const [text, setText] = useState("");
  const { prompt } = useSearchUpgrade();
  const full = count >= limit;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (full) {
      prompt(`Your plan tracks up to ${limit} keywords per site. Upgrade to track more.`);
      return;
    }
    if (await onAdd(text)) setText("");
  };

  return (
    <form className={classes.addForm} onSubmit={submit}>
      <TextInput
        className={classes.addInput}
        size="sm"
        value={text}
        onChange={(e) => setText(e.currentTarget.value)}
        placeholder="Add a keyword"
        aria-label="Keyword to track"
        maxLength={100}
      />
      <Button type="submit" size="sm" loading={saving} disabled={!text.trim()}>
        Track
      </Button>
    </form>
  );
}
