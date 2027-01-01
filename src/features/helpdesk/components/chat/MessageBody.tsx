import { MessageText } from "./MessageText";
import classes from "./MessageItem.module.css";

const STEP = /^(\d+)\.\s+(.+)$/;

function steps(block: string): RegExpExecArray[] | null {
  const matches = block.split("\n").map((line) => STEP.exec(line.trim()));
  return matches.every((match): match is RegExpExecArray => match !== null) ? matches : null;
}

export function MessageBody({ text }: { text: string }) {
  return (
    <div className={classes.body}>
      {text.split(/\n{2,}/).map((block, index) => {
        const list = steps(block);
        if (!list) return <MessageText key={index} text={block} />;
        return (
          <ol key={index} className={classes.steps}>
            {list.map(([, number, line]) => (
              <li key={number} className={classes.step}>
                <span className={classes.stepNumber}>{number}</span>
                <MessageText text={line} />
              </li>
            ))}
          </ol>
        );
      })}
    </div>
  );
}
