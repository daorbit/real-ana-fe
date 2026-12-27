import type { ReactNode } from "react";
import { Check, X } from "lucide-react";
import { SourceLogo } from "@/features/connectData/components/SourceLogo";
import type { SourceId } from "@/features/connectData/lib/sources";
import c from "./Connect.module.css";

export type JointState = "checking" | "verified" | "failed";

export const JOINT_LOGO_SIZE = 44;

const MARKS: Record<JointState, ReactNode> = {
  checking: (
    <span className={c.jointDots}>
      <i />
      <i />
      <i />
    </span>
  ),
  verified: <Check size={22} strokeWidth={2.5} className={c.jointMark} />,
  failed: <X size={22} strokeWidth={2.5} className={c.jointMark} />,
};

type Props = { source: SourceId; state: JointState; logo?: ReactNode };

export function SourceJoint({ source, state, logo }: Props) {
  return (
    <div className={c.joint} data-state={state} aria-hidden>
      {logo ?? <SourceLogo source={source} size={JOINT_LOGO_SIZE} />}
      <span className={c.jointLine} />
      {MARKS[state]}
      <span className={c.jointLine} />
      <SourceLogo source="script" size={JOINT_LOGO_SIZE} />
    </div>
  );
}
