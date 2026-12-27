import { Button } from "@mantine/core";
import { Link } from "react-router-dom";
import classes from "./StartBar.module.css";

type Props = { title: string; text: string; action: { label: string; to: string } };

export function StartBar({ title, text, action }: Props) {
  return (
    <section className={classes.bar}>
      <div className={classes.words}>
        <h2 className={classes.title}>{title}</h2>
        <p className={classes.text}>{text}</p>
      </div>
      <Button component={Link} to={action.to} className={classes.action}>
        {action.label}
      </Button>
    </section>
  );
}
