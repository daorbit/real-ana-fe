import type { ReactNode } from "react";
import s from "./Onboarding.module.css";

type Props = {
  title: string;
  lede?: string;
  above?: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
  children?: ReactNode;
};

export function SetupPanel({ title, lede, above, footer, wide = false, children }: Props) {
  return (
    <div className={s.column} data-wide={wide || undefined}>
      {above && <div className={s.above}>{above}</div>}
      <h1 className={s.title}>{title}</h1>
      {lede && <p className={s.lede}>{lede}</p>}
      {children && <div className={s.controls}>{children}</div>}
      {footer && <div className={s.foot}>{footer}</div>}
    </div>
  );
}
