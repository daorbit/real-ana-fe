import classes from "./QuantalogMark.module.css";

export function QuantalogMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <img
      src="/brand-mark.png?v=2"
      alt="Quantalog"
      width={size}
      height={size}
      decoding="sync"
      fetchPriority="high"
      className={[classes.mark, className].filter(Boolean).join(" ")}
    />
  );
}
