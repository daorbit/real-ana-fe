import { CopyButton } from "@mantine/core";
import { Check, Copy } from "lucide-react";
import c from "./Connect.module.css";

export function CopyEmail({ email }: { email: string }) {
  return (
    <div className={c.email}>
      <span className={c.emailText} translate="no">
        {email}
      </span>
      <CopyButton value={email} timeout={1500}>
        {({ copied, copy }) => (
          <button type="button" className={c.textLink} onClick={copy} aria-label="Copy email">
            {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
            {copied ? "Copied" : "Copy"}
          </button>
        )}
      </CopyButton>
    </div>
  );
}
