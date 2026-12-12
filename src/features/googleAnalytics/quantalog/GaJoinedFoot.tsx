import { AskOrbitButton } from "@/features/orbit/components/AskOrbitButton";
import classes from "@/features/googleAnalytics/quantalog/gaJoined.module.css";

export function GaJoinedFoot({ note, question }: { note: string; question: string | null }) {
  return (
    <div className={classes.foot}>
      <span className={classes.note}>{note}</span>
      {question && <AskOrbitButton question={question} label="Ask Orbit about this" />}
    </div>
  );
}
