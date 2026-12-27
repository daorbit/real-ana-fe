import type { ComponentProps } from "react";
import f from "./FormSteps.module.css";

type Props = Omit<ComponentProps<"input">, "id" | "className" | "onChange"> & {
  id: string;
  label?: string;
  hint?: string;
  error?: string | null;
  onValue: (value: string) => void;
  onEnter: () => void;
};

export function BigField({ id, label, hint, error, onValue, onEnter, ...input }: Props) {
  const note = error ?? hint;
  const noteId = `${id}-note`;

  return (
    <div>
      {label && (
        <label className={f.eyebrow} htmlFor={id}>
          {label}
        </label>
      )}
      <input
        {...input}
        id={id}
        className={f.bigInput}
        aria-invalid={Boolean(error)}
        aria-describedby={note ? noteId : undefined}
        onChange={(event) => onValue(event.currentTarget.value)}
        onKeyDown={(event) => event.key === "Enter" && onEnter()}
      />
      {note && (
        <div id={noteId} className={error ? f.error : f.hint}>
          {note}
        </div>
      )}
    </div>
  );
}
