import { CopyButton } from "@mantine/core";
import { Check, ChevronRight, Copy, Mail, Send, type LucideIcon } from "lucide-react";
import { useAuth } from "@/features/auth/context";
import { developerEmailHref } from "@/features/workspace/developerEmail";
import type { FrameworkGuide } from "@/features/workspace/frameworks";
import { ArrowText } from "@/shared/ui/ArrowText";
import { scriptStepsHref } from "./lib/setupEmail";
import c from "./Connect.module.css";

function RowBody({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <>
      <Icon size={22} className={c.actionIcon} aria-hidden />
      <span className={c.actionMain}>
        <span className={c.actionTitle}>{title}</span>
        <span className={c.actionText}>
          <ArrowText text={text} />
        </span>
      </span>
      <ChevronRight size={18} aria-hidden />
    </>
  );
}

export function ScriptPhoneActions({
  domain,
  guide,
  snippet,
}: {
  domain: string;
  guide: FrameworkGuide;
  snippet: string;
}) {
  const { user } = useAuth();

  return (
    <div className={c.actionList}>
      <a className={c.actionRow} href={scriptStepsHref(user?.email ?? "", domain, guide.placement, snippet)}>
        <RowBody icon={Mail} title="Email it to me" text="Add it later from your computer" />
      </a>
      <a className={c.actionRow} href={developerEmailHref({ domain, guide, snippet })}>
        <RowBody icon={Send} title="Send to my developer" text="They get the code and the steps" />
      </a>
      <CopyButton value={snippet} timeout={1500}>
        {({ copied, copy }) => (
          <button type="button" className={c.actionRow} onClick={copy}>
            <RowBody icon={copied ? Check : Copy} title={copied ? "Copied" : "Copy the code"} text={guide.placement} />
          </button>
        )}
      </CopyButton>
    </div>
  );
}
