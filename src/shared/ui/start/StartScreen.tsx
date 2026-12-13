import type { ReactNode } from "react";
import { UnstyledButton } from "@mantine/core";
import { ChevronRight, type LucideIcon } from "lucide-react";
import classes from "./StartScreen.module.css";

export type StartHue = "indigo" | "blue" | "teal" | "orange" | "pink" | "yellow" | "violet" | "green" | "cyan" | "grape";

export function StartScreen({ children }: { children: ReactNode }) {
  return (
    <div className={classes.start} data-start-screen>
      {children}
    </div>
  );
}

export function StartHero({
  id,
  icon: Icon,
  mark,
  hue,
  title,
  text,
  children,
}: {
  id: string;
  icon?: LucideIcon;
  mark?: ReactNode;
  hue?: StartHue;
  title: string;
  text: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className={classes.hero} aria-labelledby={id} data-hue={hue}>
      <span className={classes.heroMark} aria-hidden>
        {mark ?? (Icon && <Icon size={30} strokeWidth={1.75} />)}
      </span>
      <h2 id={id} className={classes.heroTitle}>{title}</h2>
      <p className={classes.heroText}>{text}</p>
      {children && <div className={classes.heroBody}>{children}</div>}
    </section>
  );
}

export function StartChips({
  label,
  items,
  active,
  onPick,
}: {
  label?: string;
  items: { label: string; value: string }[];
  active?: string;
  onPick: (value: string) => void;
}) {
  return (
    <div className={classes.chips}>
      {label && <span className={classes.chipsLabel}>{label}</span>}
      {items.map((item) => (
        <UnstyledButton
          key={item.value}
          className={classes.chip}
          data-active={active === item.value || undefined}
          onClick={() => onPick(item.value)}
        >
          {item.label}
        </UnstyledButton>
      ))}
    </div>
  );
}

export type StartItem = { icon: LucideIcon; title: string; text: ReactNode; onClick?: () => void };

function StartItemContent({ item, number }: { item: StartItem; number?: number }) {
  const Icon = item.icon;
  return (
    <>
      <span className={classes.itemIcon} aria-hidden>
        <Icon size={18} strokeWidth={1.75} />
      </span>
      <span className={classes.itemText}>
        <span className={classes.itemTitle}>
          {number !== undefined && <span className={classes.itemNumber}>{number}</span>}
          {item.title}
        </span>
        <span className={classes.itemBody}>{item.text}</span>
      </span>
      {item.onClick && <ChevronRight size={16} className={classes.itemArrow} aria-hidden />}
    </>
  );
}

function StartList({ items, columns, numbered }: { items: StartItem[]; columns: 2 | 3; numbered?: boolean }) {
  return (
    <ol className={classes.list} data-columns={columns}>
      {items.map((item, i) => (
        <li key={item.title} className={classes.item} data-interactive={item.onClick ? true : undefined}>
          {item.onClick ? (
            <UnstyledButton className={classes.itemAction} onClick={item.onClick}>
              <StartItemContent item={item} number={numbered ? i + 1 : undefined} />
            </UnstyledButton>
          ) : (
            <StartItemContent item={item} number={numbered ? i + 1 : undefined} />
          )}
        </li>
      ))}
    </ol>
  );
}

export function StartFeatures({
  id,
  title,
  sub,
  items,
  columns = 2,
}: {
  id: string;
  title: string;
  sub?: string;
  items: StartItem[];
  columns?: 2 | 3;
}) {
  return (
    <section className={classes.group} aria-labelledby={id}>
      <div className={classes.groupHead}>
        <h3 id={id} className={classes.groupTitle}>{title}</h3>
        {sub && <p className={classes.groupSub}>{sub}</p>}
      </div>
      <StartList items={items} columns={columns} />
    </section>
  );
}

export function StartSteps({ label, steps }: { label: string; steps: StartItem[] }) {
  return (
    <section className={classes.group} aria-label={label}>
      <div className={classes.groupHead}>
        <h3 className={classes.groupTitle}>{label}</h3>
      </div>
      <StartList items={steps} columns={3} numbered />
    </section>
  );
}
