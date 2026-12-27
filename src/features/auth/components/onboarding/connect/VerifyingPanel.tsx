import type { ReactNode } from "react";
import type { SourceId } from "@/features/connectData/lib/sources";
import { SetupPanel } from "../SetupPanel";
import { StepFooter } from "../StepFooter";
import { FactList, type Fact } from "./FactList";
import { SourceJoint } from "./SourceJoint";

type Props = {
  source: SourceId;
  logo?: ReactNode;
  title: string;
  lede: string;
  facts: Fact[];
  link?: { label: string; href: string };
  onCancel: () => void;
};

export function VerifyingPanel({ source, logo, title, lede, facts, link, onCancel }: Props) {
  return (
    <SetupPanel
      wide
      above={<SourceJoint source={source} state="checking" logo={logo} />}
      title={title}
      lede={lede}
      footer={<StepFooter onBack={onCancel} backLabel="Cancel" label={link?.label} href={link?.href} />}
    >
      <div role="status">
        <FactList facts={facts} />
      </div>
    </SetupPanel>
  );
}
