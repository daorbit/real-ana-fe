import type { ReactNode } from "react";
import classes from "@/features/googleAnalytics/board/thumbs/gaThumbs.module.css";

type Box = { x: number; y: number; w: number; h: number };

export const c = classes;

export function Thumb({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg className={classes.svg} viewBox="0 0 160 66" role="img" aria-label={label}>
      {children}
    </svg>
  );
}

export function Frame({ x, y, w, h, r = 6 }: Box & { r?: number }) {
  return <rect className={classes.frame} x={x} y={y} width={w} height={h} rx={r} />;
}

export function Lines({ x, y, w, rows, gap = 6 }: { x: number; y: number; w: number; rows: number; gap?: number }) {
  return (
    <g>
      {Array.from({ length: rows }, (_, i) => (
        <rect key={i} className={classes.faint} x={x} y={y + i * gap} width={w * (i % 2 ? 0.7 : 1)} height={2.5} rx={1.25} />
      ))}
    </g>
  );
}

export function HBars({ x, y, w, values, h = 6, gap = 4 }: { x: number; y: number; w: number; values: number[]; h?: number; gap?: number }) {
  return (
    <g>
      {values.map((v, i) => (
        <rect key={i} className={classes.accent} x={x} y={y + i * (h + gap)} width={w * v} height={h} rx={2} fillOpacity={1 - i * 0.16} />
      ))}
    </g>
  );
}

export function Columns({ x, y, w, h, values, highlight }: Box & { values: number[]; highlight?: number }) {
  const step = w / values.length;
  const bar = step * 0.62;
  return (
    <g>
      {values.map((v, i) => (
        <rect
          key={i}
          className={highlight === undefined || highlight === i ? classes.accent : classes.soft}
          x={x + i * step + (step - bar) / 2}
          y={y + h - h * v}
          width={bar}
          height={h * v}
          rx={1.5}
        />
      ))}
    </g>
  );
}

function pathOf({ x, y, w, h }: Box, values: number[]): string {
  const step = w / (values.length - 1);
  return values.map((v, i) => `${i ? "L" : "M"}${(x + i * step).toFixed(1)} ${(y + h - h * v).toFixed(1)}`).join(" ");
}

export function Line({ values, area, dashed, ...box }: Box & { values: number[]; area?: boolean; dashed?: boolean }) {
  const d = pathOf(box, values);
  return (
    <g>
      {area && <path className={classes.area} d={`${d} L${box.x + box.w} ${box.y + box.h} L${box.x} ${box.y + box.h} Z`} />}
      <path className={dashed ? classes.dashed : classes.stroke} d={d} />
    </g>
  );
}

export function pointOf(box: Box, values: number[], i: number): [number, number] {
  const step = box.w / (values.length - 1);
  return [box.x + i * step, box.y + box.h - box.h * values[i]];
}

export function Donut({ cx, cy, r, parts, width = 8 }: { cx: number; cy: number; r: number; parts: number[]; width?: number }) {
  const length = 2 * Math.PI * r;
  let offset = 0;
  return (
    <g transform={`rotate(-90 ${cx} ${cy})`}>
      {parts.map((p, i) => {
        const dash = p * length;
        const el = (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            className={classes.ring}
            strokeOpacity={1 - i * 0.22}
            strokeWidth={width}
            strokeDasharray={`${Math.max(dash - 1.5, 0)} ${length}`}
            strokeDashoffset={-offset}
          />
        );
        offset += dash;
        return el;
      })}
    </g>
  );
}

export function Page({ x, y, w, h }: Box) {
  const fold = 8;
  return (
    <g>
      <path className={classes.frame} d={`M${x} ${y + 3} Q${x} ${y} ${x + 3} ${y} H${x + w - fold} L${x + w} ${y + fold} V${y + h - 3} Q${x + w} ${y + h} ${x + w - 3} ${y + h} H${x + 3} Q${x} ${y + h} ${x} ${y + h - 3} Z`} />
      <path className={classes.ink} d={`M${x + w - fold} ${y} V${y + fold} H${x + w}`} />
    </g>
  );
}

export function Globe({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g>
      <circle className={classes.frame} cx={cx} cy={cy} r={r} />
      <ellipse className={classes.ink} cx={cx} cy={cy} rx={r * 0.45} ry={r} />
      <path className={classes.ink} d={`M${cx - r} ${cy} H${cx + r} M${cx - r * 0.86} ${cy - r * 0.5} H${cx + r * 0.86} M${cx - r * 0.86} ${cy + r * 0.5} H${cx + r * 0.86}`} />
    </g>
  );
}

export function Pin({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path className={classes.accent} d="M0 0 C-6 -7 -6 -14 0 -14 C6 -14 6 -7 0 0 Z" />
      <circle className={classes.frame} cx={0} cy={-9} r={2} />
    </g>
  );
}

export function Person({ x, y, s = 1, tone = "accent" }: { x: number; y: number; s?: number; tone?: "accent" | "soft" }) {
  const cls = tone === "accent" ? classes.accent : classes.soft;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle className={cls} cx={0} cy={-14} r={5} />
      <path className={cls} d="M-9 0 C-9 -6 -5 -8 0 -8 C5 -8 9 -6 9 0 Z" />
    </g>
  );
}

export function Laptop({ x, y, w = 40 }: { x: number; y: number; w?: number }) {
  const h = w * 0.62;
  return (
    <g>
      <rect className={classes.frame} x={x} y={y} width={w} height={h} rx={3} />
      <rect className={classes.soft} x={x + 3} y={y + 3} width={w - 6} height={h - 6} rx={1.5} />
      <path className={classes.ink} d={`M${x - 5} ${y + h + 3} H${x + w + 5}`} />
    </g>
  );
}

export function Phone({ x, y, h = 30 }: { x: number; y: number; h?: number }) {
  const w = h * 0.52;
  return (
    <g>
      <rect className={classes.frame} x={x} y={y} width={w} height={h} rx={3} />
      <rect className={classes.soft} x={x + 2} y={y + 4} width={w - 4} height={h - 8} rx={1} />
    </g>
  );
}

export function Window({ x, y, w, h, tabs = 0 }: Box & { tabs?: number }) {
  return (
    <g>
      <rect className={classes.frame} x={x} y={y} width={w} height={h} rx={4} />
      <path className={classes.ink} d={`M${x} ${y + 10} H${x + w}`} />
      {[0, 1, 2].map((i) => (
        <circle key={i} className={i === 0 ? classes.bad : classes.faint} cx={x + 6 + i * 6} cy={y + 5} r={1.8} />
      ))}
      {Array.from({ length: tabs }, (_, i) => (
        <rect key={i} className={i === 0 ? classes.soft : classes.faint} x={x + 26 + i * 18} y={y + 2.5} width={15} height={5} rx={2} />
      ))}
    </g>
  );
}

export function Tag({ x, y, text, w }: { x: number; y: number; text: string; w?: number }) {
  const width = w ?? text.length * 5.4 + 10;
  return (
    <g>
      <rect className={classes.accent} x={x} y={y} width={width} height={12} rx={6} />
      <text className={classes.onAccent} x={x + width / 2} y={y + 8.6} textAnchor="middle">
        {text}
      </text>
    </g>
  );
}

export function Arrow({ d, tone = "accent" }: { d: string; tone?: "accent" | "good" | "bad" }) {
  const cls = tone === "good" ? classes.goodStroke : tone === "bad" ? classes.badStroke : classes.stroke;
  return <path className={cls} d={d} />;
}
