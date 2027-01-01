import { BookOpen } from "lucide-react";
import type { SourceLink } from "../../types";
import classes from "./MessageItem.module.css";

export function SourceLinks({ sources }: { sources: SourceLink[] }) {
  if (!sources.length) return null;
  return (
    <div className={classes.sources}>
      {sources.map((source) => (
        <a key={source.label} href={source.url} target="_blank" rel="noopener noreferrer" className={classes.source}>
          <BookOpen size={14} aria-hidden />
          {source.label}
        </a>
      ))}
    </div>
  );
}
