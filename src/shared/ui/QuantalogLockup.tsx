import { QuantalogMark } from "./QuantalogMark";
import classes from "./QuantalogLockup.module.css";

export function QuantalogLockup({ size = 26 }: { size?: number }) {
  return (
    <span className={classes.lockup} aria-label="Quantalog">
      <QuantalogMark size={size} />
      <span className={classes.word} aria-hidden>
        uantalog
      </span>
      <span className={classes.dot} aria-hidden />
    </span>
  );
}
