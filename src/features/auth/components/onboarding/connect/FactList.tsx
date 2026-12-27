import { Check, X } from "lucide-react";
import c from "./Connect.module.css";

export type Fact = { label: string; value?: string; state?: "ok" | "bad" | "wait" };

export function FactList({ facts }: { facts: Fact[] }) {
  return (
    <ul className={c.facts}>
      {facts.map(({ label, value, state }) => (
        <li key={label} className={c.fact}>
          <span className={c.factLabel}>{label}</span>
          {value && (
            <span className={c.factValue} data-state={state}>
              {value}
              {state === "ok" && <Check size={16} strokeWidth={2.25} aria-hidden />}
              {state === "bad" && <X size={16} strokeWidth={2.25} aria-hidden />}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
