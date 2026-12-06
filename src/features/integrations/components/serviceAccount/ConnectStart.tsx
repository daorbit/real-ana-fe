import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";
import classes from "./ConnectStart.module.css";

interface Props {
  logo: string;
  title: string;
  text: string;
  note?: string;
  action?: ReactNode;
  children?: ReactNode;
}

export function ConnectStart({ logo, title, text, note, action, children }: Props) {
  return (
    <section className={classes.start}>
      <header className={classes.head}>
        <img src={logo} alt="" width={56} height={56} className={classes.logo} />
        <h2 className={classes.title}>{title}</h2>
        <p className={classes.text}>{text}</p>
        {action && <div className={classes.action}>{action}</div>}
      </header>
      {children && <div className={classes.body}>{children}</div>}
      {note && (
        <p className={classes.note}>
          <ShieldCheck size={14} className={classes.noteIcon} />
          {note}
        </p>
      )}
    </section>
  );
}
