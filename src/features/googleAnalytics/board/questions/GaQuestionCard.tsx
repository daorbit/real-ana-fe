import { UnstyledButton } from "@mantine/core";
import { Check, Plus } from "lucide-react";
import { questionWidgetNames, type GaQuestion } from "@/features/googleAnalytics/board/questions/gaQuestions";
import classes from "@/features/googleAnalytics/board/questions/gaQuestions.module.css";

function addLabel(missing: number, total: number): string {
  if (missing === 0) return "On your board";
  if (missing === total) return total === 1 ? "Add 1 widget" : `Add ${total} widgets`;
  return missing === 1 ? "Add the 1 missing widget" : `Add ${missing} missing widgets`;
}

export function GaQuestionCard({
  question,
  missing,
  onPick,
}: {
  question: GaQuestion;
  missing: number;
  onPick: () => void;
}) {
  const Icon = question.icon;
  const done = missing === 0;
  return (
    <UnstyledButton
      className={classes.card}
      data-done={done || undefined}
      disabled={done}
      onClick={onPick}
      aria-label={done ? `${question.question} Already on your board` : `${question.question} ${addLabel(missing, question.widgets.length)}`}
    >
      <span className={classes.icon}>
        <Icon size={18} strokeWidth={1.8} aria-hidden />
      </span>
      <span className={classes.text}>
        <span className={classes.question}>{question.question}</span>
        <span className={classes.answer}>{question.answer}</span>
        <span className={classes.widgets}>{questionWidgetNames(question).join(" · ")}</span>
      </span>
      <span className={classes.cta}>
        {done ? <Check size={14} aria-hidden /> : <Plus size={14} aria-hidden />}
        {addLabel(missing, question.widgets.length)}
      </span>
    </UnstyledButton>
  );
}
