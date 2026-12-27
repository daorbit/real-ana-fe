import { Mail } from "lucide-react";
import c from "./Connect.module.css";

export function EmailStepsRow({ href }: { href: string }) {
  return (
    <a className={c.emailSteps} href={href}>
      <Mail size={18} aria-hidden />
      <span className={c.emailStepsText}>Easier on a computer?</span>
      <span className={c.emailStepsAction}>Email me the steps</span>
    </a>
  );
}
