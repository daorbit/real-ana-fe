import { useMemo } from "react";
import { GA_QUESTIONS, type GaQuestion } from "@/features/googleAnalytics/board/questions/gaQuestions";
import { GaQuestionCard } from "@/features/googleAnalytics/board/questions/GaQuestionCard";
import classes from "@/features/googleAnalytics/board/questions/gaQuestions.module.css";

export function GaQuestionGrid({ added, onPick }: { added: string; onPick: (question: GaQuestion) => void }) {
  const onBoard = useMemo(() => new Set(added.split(",").filter(Boolean)), [added]);
  return (
    <div className={classes.grid}>
      {GA_QUESTIONS.map((question) => (
        <GaQuestionCard
          key={question.id}
          question={question}
          missing={question.widgets.filter((w) => !onBoard.has(w.id)).length}
          onPick={() => onPick(question)}
        />
      ))}
    </div>
  );
}
