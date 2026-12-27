import { Fragment, type ReactNode } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import { ArrowText } from "@/shared/ui/ArrowText";
import f from "../FormSteps.module.css";
import c from "./Connect.module.css";

type Props = {
  label?: string;
  title: string;
  path?: string[];
  text?: string;
  link?: { label: string; href: string };
  children: ReactNode;
};

export function GuideStep({ label, title, path, text, link, children }: Props) {
  return (
    <section>
      {label && <div className={f.eyebrow}>{label}</div>}
      <div className={c.stepHead}>
        <h2 className={c.stepTitle}>{title}</h2>
        {link && (
          <a className={c.textLink} href={link.href} target="_blank" rel="noopener noreferrer">
            {link.label}
            <ExternalLink size={13} aria-hidden />
          </a>
        )}
      </div>
      {path && (
        <p className={c.path}>
          {path.map((part, index) => (
            <Fragment key={part}>
              {index > 0 && <ArrowRight size={14} aria-hidden />}
              <span className={c.pathPart}>{part}</span>
            </Fragment>
          ))}
        </p>
      )}
      {text && (
        <p className={c.path}>
          <ArrowText text={text} />
        </p>
      )}
      <div className={c.stepBody}>{children}</div>
    </section>
  );
}
