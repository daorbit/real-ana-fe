import { ExternalLink } from "lucide-react";
import c from "./Connect.module.css";

export function OpenSiteLink({ domain }: { domain: string }) {
  return (
    <a className={c.pill} href={`https://${domain}`} target="_blank" rel="noopener noreferrer">
      Open {domain}
      <ExternalLink size={14} aria-hidden />
    </a>
  );
}
