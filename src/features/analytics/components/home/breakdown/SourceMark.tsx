import { ArrowUpRight, Link2 } from "lucide-react";
import { isDirect, sourceLogo } from "@/features/analytics/lib/homeSources";

export function SourceMark({ name }: { name: string }) {
  const logo = sourceLogo(name);
  if (logo) return <img src={logo} alt={name} title={name} loading="lazy" />;
  const Icon = isDirect(name) ? Link2 : ArrowUpRight;
  return (
    <span title={name} role="img" aria-label={name}>
      <Icon aria-hidden />
    </span>
  );
}
