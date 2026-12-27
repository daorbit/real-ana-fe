import { SOURCES, type SourceId } from "@/features/connectData/lib/sources";
import { QuantalogMark } from "@/shared/ui/QuantalogMark";

export function SourceLogo({ source, size = 34 }: { source: SourceId; size?: number }) {
  const logo = SOURCES.find((item) => item.id === source)?.logo;
  if (!logo) return <QuantalogMark size={size} />;
  return <img src={logo} alt="" width={size} height={size} decoding="async" />;
}
