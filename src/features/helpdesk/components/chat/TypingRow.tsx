import { OrbitMark } from "@/features/orbit/components/OrbitMark";
import { PRODUCT } from "../../config/product";
import classes from "./TypingRow.module.css";

export function TypingRow() {
  return (
    <div className={classes.row} role="status">
      <OrbitMark size={34} />
      <span className={classes.bubble} aria-hidden>
        <span className={classes.dot} />
        <span className={classes.dot} />
        <span className={classes.dot} />
      </span>
      <span className={classes.label}>{PRODUCT.assistantName} is writing</span>
    </div>
  );
}
