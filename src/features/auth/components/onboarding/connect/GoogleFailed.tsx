import type { SourceId } from "@/features/connectData/lib/sources";
import f from "../FormSteps.module.css";
import type { VerifyFailure } from "./lib/verifyFailure";
import { CopyEmail } from "./CopyEmail";
import type { Fact } from "./FactList";
import { ResultPanel } from "./ResultPanel";

type Props = {
  source: SourceId;
  failure: VerifyFailure;
  title: string;
  facts: Fact[];
  email: string;
  onBack: () => void;
  onRetry: () => void;
};

export function GoogleFailed({ source, failure, title, facts, email, onBack, onRetry }: Props) {
  return (
    <ResultPanel
      source={source}
      verified={false}
      title={failure.access ? title : "We can't connect this property"}
      lede={failure.access ? "Google can take a minute after you add the email." : failure.message}
      facts={facts}
      onBack={onBack}
      onNext={onRetry}
    >
      {failure.access && (
        <div>
          <div className={f.eyebrow}>Check this email is added</div>
          <CopyEmail email={email} />
        </div>
      )}
    </ResultPanel>
  );
}
