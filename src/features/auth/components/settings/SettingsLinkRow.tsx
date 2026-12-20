import { UnstyledButton } from "@mantine/core";
import { ArrowUpRight, ChevronRight, type LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import classes from "./SettingsLinkRow.module.css";

type Target =
  | { to: string; href?: never; onClick?: never }
  | { href: string; to?: never; onClick?: never }
  | { onClick: () => void; to?: never; href?: never };

type Props = Target & { icon: LucideIcon; label: string; hint?: string };

export function SettingsLinkRow({ icon: Icon, label, hint, to, href, onClick }: Props) {
  const Arrow = href ? ArrowUpRight : ChevronRight;
  const content = (
    <>
      <Icon size={17} strokeWidth={1.75} className={classes.icon} aria-hidden />
      <span className={classes.text}>
        <span className={classes.label}>{label}</span>
        {hint && <span className={classes.hint}>{hint}</span>}
      </span>
      <Arrow size={16} strokeWidth={1.75} className={classes.arrow} aria-hidden />
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes.row}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={classes.row}>
        {content}
      </a>
    );
  }

  return (
    <UnstyledButton className={classes.row} onClick={onClick}>
      {content}
    </UnstyledButton>
  );
}
