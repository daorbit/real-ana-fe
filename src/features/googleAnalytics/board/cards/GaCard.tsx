import type { ReactNode, Ref } from "react";
import { useGaBoard } from "@/features/googleAnalytics/board/GaBoardContext";
import { widgetSubtitle, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import { stackLayout } from "@/features/googleAnalytics/board/gaStackLayout";
import { GaWidgetBody } from "@/features/googleAnalytics/board/GaWidgetBody";
import classes from "@/features/googleAnalytics/board/cards/gaCard.module.css";

export type GaDropSide = { side: "before" | "after" | undefined; wide: boolean };

type Props = {
  spec: GaWidgetSpec;
  span: number;
  flow: boolean;
  leading?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  still?: boolean;
  ring?: boolean;
  dragging?: boolean;
  drop?: GaDropSide;
  ref?: Ref<HTMLElement>;
};

export function GaCard({ spec, span, flow, leading, actions, footer, still, ring, dragging, drop, ref }: Props) {
  const { source } = useGaBoard();
  return (
    <article
      ref={ref}
      className={classes.card}
      aria-label={spec.name}
      data-span={span}
      data-stacked={flow || undefined}
      data-ring={ring || undefined}
      data-dragging={dragging || undefined}
      data-drop={drop?.side}
      data-drop-wide={(drop?.side && drop.wide) || undefined}
    >
      <header className={classes.head}>
        {leading}
        <div className={classes.text}>
          <h3 className={classes.title} title={spec.name}>
            {spec.name}
          </h3>
          <span className={classes.sub}>{widgetSubtitle(spec, source.period)}</span>
        </div>
        {actions && <div className={classes.actions}>{actions}</div>}
      </header>
      <div className={classes.body} data-flow={(flow && stackLayout(spec) === "flow") || undefined} inert={still}>
        <GaWidgetBody spec={spec} />
      </div>
      {footer && <footer className={classes.foot}>{footer}</footer>}
    </article>
  );
}
