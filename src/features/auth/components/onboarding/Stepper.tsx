import s from "./Onboarding.module.css";

export function Stepper({ step, steps }: { step: number; steps: string[] }) {
  const total = steps.length;

  return (
    <div className={s.progress} role="group" aria-label={`Step ${step + 1} of ${total}: ${steps[step]}`}>
      <span className={s.progressCount} aria-hidden="true">
        {step + 1} / {total}
      </span>
      <span className={s.progressLabel} aria-hidden="true">
        {steps[step]}
      </span>
      <span className={s.segments} aria-hidden="true">
        {steps.map((label, index) => (
          <span key={label} className={s.segment} data-reached={index <= step || undefined} />
        ))}
      </span>
      <span className={s.progressRule} data-last={step === total - 1 || undefined} aria-hidden="true" />
    </div>
  );
}
