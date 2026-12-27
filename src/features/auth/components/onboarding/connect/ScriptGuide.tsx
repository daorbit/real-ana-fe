import { SendToDeveloperButton } from "@/features/workspace/components/SendToDeveloperButton";
import {
  frameworkLanguage,
  type FrameworkGuide,
  type FrameworkId,
} from "@/features/workspace/frameworks";
import { CodeBlock } from "@/shared/ui/CodeBlock";
import f from "../FormSteps.module.css";
import { FrameworkSelect } from "./FrameworkSelect";
import { GuideStep } from "./GuideStep";
import c from "./Connect.module.css";

type Props = {
  domain: string;
  guide: FrameworkGuide;
  snippet: string;
  onFramework: (framework: FrameworkId) => void;
};

export function ScriptGuide({ domain, guide, snippet, onFramework }: Props) {
  return (
    <div className={c.steps}>
      <div>
        <span id="onb-built-with" className={f.eyebrow}>
          Built with
        </span>
        <FrameworkSelect labelId="onb-built-with" value={guide} onChange={onFramework} />
      </div>

      <GuideStep title="Paste this code" text={guide.placement}>
        <div translate="no">
          <CodeBlock code={snippet} filename={guide.filename} language={frameworkLanguage(guide.id)} />
        </div>
        {guide.note && <p className={c.note}>{guide.note}</p>}
        <div className={c.send}>
          <SendToDeveloperButton domain={domain} guide={guide} snippet={snippet} size="sm" />
        </div>
      </GuideStep>
    </div>
  );
}
