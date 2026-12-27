import type { ReactNode } from "react";
import type { SourceId } from "@/features/connectData/lib/sources";
import { SetupPanel } from "../SetupPanel";
import { StepFooter } from "../StepFooter";
import { FactList, type Fact } from "./FactList";
import { SourceJoint } from "./SourceJoint";
import c from "./Connect.module.css";

type Props = {
  source: SourceId;
  logo?: ReactNode;
  verified: boolean;
  title: string;
  lede: string;
  facts: Fact[];
  onBack: () => void;
  onNext: () => void;
  children?: ReactNode;
};

export function ResultPanel({ source, logo, verified, title, lede, facts, onBack, onNext, children }: Props) {
  return (
    <SetupPanel
      wide
      above={<SourceJoint source={source} state={verified ? "verified" : "failed"} logo={logo} />}
      title={title}
      lede={lede}
      footer={<StepFooter onBack={onBack} onSubmit={onNext} label={verified ? "Continue" : "Verify again"} />}
    >
      <FactList facts={facts} />
      {children && <div className={c.fix}>{children}</div>}
    </SetupPanel>
  );
}
