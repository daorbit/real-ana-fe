import { Link } from "react-router-dom";
import { Button } from "@mantine/core";
import { Check } from "lucide-react";
import { SourceLogo } from "@/features/connectData/components/SourceLogo";
import type { SourceDef, SourceId } from "@/features/connectData/lib/sources";
import classes from "@/features/connectData/components/SourceList.module.css";

type Props = {
  sources: SourceDef[];
  connected: Map<SourceId, string>;
  hrefFor: (source: SourceId) => string;
};

export function SourceList({ sources, connected, hrefFor }: Props) {
  return (
    <ul className={classes.list}>
      {sources.map(({ id, name, text }) => {
        const detail = connected.get(id);
        return (
          <li key={id} className={classes.row}>
            <span className={classes.logo}>
              <SourceLogo source={id} />
            </span>
            <span className={classes.main}>
              <span className={classes.name}>{name}</span>
              <span className={classes.text}>{detail ?? text}</span>
            </span>
            {detail ? (
              <span className={classes.verified}>
                <Check size={16} strokeWidth={2.25} aria-hidden />
                Verified
              </span>
            ) : (
              <Button
                component={Link}
                to={hrefFor(id)}
                variant="default"
                className={classes.connect}
                aria-label={`Connect ${name}`}
              >
                Connect
              </Button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
