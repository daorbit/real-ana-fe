import { Button } from "@mantine/core";
import { SUGGESTED_QUESTIONS } from "../../config/product";
import classes from "./InChat.module.css";

export function QuickQuestions({ onPick }: { onPick: (question: string) => void }) {
  return (
    <div className={classes.quick} role="group" aria-label="Common questions">
      {SUGGESTED_QUESTIONS.map((question) => (
        <Button key={question} variant="default" className={classes.quickButton} onClick={() => onPick(question)}>
          {question}
        </Button>
      ))}
    </div>
  );
}
