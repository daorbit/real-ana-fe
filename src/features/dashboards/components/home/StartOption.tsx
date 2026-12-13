import type { ReactNode } from "react";
import { UnstyledButton } from "@mantine/core";
import { ChevronRight } from "lucide-react";
import type { DashboardTemplate } from "@/features/dashboards/templates";
import classes from "@/features/dashboards/components/home/Home.module.css";

function StartTile({
  icon,
  title,
  text,
  meta,
  onClick,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  meta: string;
  onClick: () => void;
}) {
  return (
    <UnstyledButton className={classes.alt} onClick={onClick}>
      <span className={classes.altHead}>
        <span className={classes.altIcon}>{icon}</span>
        <ChevronRight size={16} className={classes.altArrow} />
      </span>
      <span className={classes.altTitle}>{title}</span>
      <span className={classes.altText}>{text}</span>
      <span className={classes.altMeta}>{meta}</span>
    </UnstyledButton>
  );
}

export function StartTemplate({ template, onOpen }: { template: DashboardTemplate; onOpen: () => void }) {
  const Icon = template.icon;
  const meta = [`${template.layout.length} widgets`, template.category].filter(Boolean).join(" · ");
  return (
    <StartTile
      icon={<Icon size={18} />}
      title={template.name}
      text={template.tagline}
      meta={meta}
      onClick={onOpen}
    />
  );
}

export function StartOption({
  icon,
  title,
  text,
  meta,
  onClick,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  meta: string;
  onClick: () => void;
}) {
  return <StartTile icon={icon} title={title} text={text} meta={meta} onClick={onClick} />;
}
