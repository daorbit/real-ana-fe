import { Fragment } from "react";
import { ArrowRight } from "lucide-react";
import classes from "./ArrowText.module.css";

const ARROW = /\s*→\s*/;

export function ArrowText({ text }: { text: string }) {
  return (
    <span>
      {text.split(ARROW).map((part, index) => (
        <Fragment key={`${index}-${part}`}>
          {index > 0 && <ArrowRight className={classes.arrow} aria-hidden />}
          {part}
        </Fragment>
      ))}
    </span>
  );
}
