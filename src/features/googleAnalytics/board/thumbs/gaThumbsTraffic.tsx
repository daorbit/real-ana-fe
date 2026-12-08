import type { ReactElement } from "react";
import { Arrow, Donut, Frame, HBars, Line, Person, Tag, c, pointOf } from "@/features/googleAnalytics/board/thumbs/gaThumbParts";

const WAVE = [0.35, 0.5, 0.42, 0.62, 0.55, 0.78, 0.7, 0.9];
const PREV = [0.3, 0.38, 0.45, 0.4, 0.5, 0.48, 0.58, 0.6];

function Favicon({ x, y, tone }: { x: number; y: number; tone: number }) {
  return <circle className={c.accent} cx={x} cy={y} r={3.5} fillOpacity={1 - tone * 0.2} />;
}

export const TRAFFIC_THUMBS: Record<string, () => ReactElement> = {
  keyMetrics: () => (
    <g>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <Frame x={8 + i * 37} y={6} w={33} h={22} r={4} />
          <rect className={c.faint} x={13 + i * 37} y={11} width={14} height={2.5} rx={1.2} />
          <rect className={i === 0 ? c.accent : c.rule} x={13 + i * 37} y={17} width={20} height={5} rx={1.5} />
        </g>
      ))}
      <Line x={10} y={34} w={140} h={26} values={WAVE} area />
    </g>
  ),
  dailyVisits: () => (
    <g>
      <Frame x={8} y={4} w={144} h={58} />
      <Line x={16} y={14} w={128} h={40} values={PREV} dashed />
      <Line x={16} y={14} w={128} h={40} values={WAVE} area />
      {(() => {
        const [x, y] = pointOf({ x: 16, y: 14, w: 128, h: 40 }, WAVE, 7);
        return <circle className={c.accent} cx={x} cy={y} r={3} />;
      })()}
    </g>
  ),
  usersOverTime: () => (
    <g>
      <Frame x={8} y={4} w={144} h={58} />
      <Line x={44} y={14} w={100} h={40} values={[0.3, 0.45, 0.4, 0.6, 0.55, 0.72, 0.85]} area />
      <Person x={26} y={48} s={1.1} />
    </g>
  ),
  keyEventsOverTime: () => (
    <g>
      <Frame x={8} y={4} w={144} h={58} />
      <Line x={16} y={16} w={128} h={38} values={[0.2, 0.35, 0.3, 0.55, 0.5, 0.7, 0.92]} />
      {[1, 3, 6].map((i) => {
        const [x, y] = pointOf({ x: 16, y: 16, w: 128, h: 38 }, [0.2, 0.35, 0.3, 0.55, 0.5, 0.7, 0.92], i);
        return (
          <g key={i}>
            <path className={c.ink} d={`M${x} ${y} V${y - 11}`} />
            <path className={c.good} d={`M${x} ${y - 11} L${x + 8} ${y - 8} L${x} ${y - 5} Z`} />
          </g>
        );
      })}
    </g>
  ),
  newVsReturning: () => (
    <g>
      <Donut cx={50} cy={33} r={22} parts={[0.68, 0.32]} width={9} />
      <Person x={108} y={30} s={0.9} />
      <Person x={132} y={30} s={0.9} tone="soft" />
      <Arrow d="M118 42 C126 52 138 50 140 38" />
      <path className={c.accent} d="M137 37 L141 35 L143 40 Z" />
    </g>
  ),
  channels: () => (
    <g>
      <Donut cx={46} cy={33} r={22} parts={[0.42, 0.24, 0.16, 0.1, 0.08]} width={9} />
      <HBars x={86} y={13} w={62} values={[0.9, 0.6, 0.42, 0.28]} h={6} gap={6} />
    </g>
  ),
  sources: () => (
    <g>
      {[0, 1, 2, 3].map((i) => (
        <Favicon key={i} x={20} y={14 + i * 12} tone={i} />
      ))}
      <HBars x={30} y={11} w={120} values={[0.95, 0.66, 0.44, 0.3]} h={6} gap={6} />
    </g>
  ),
  sourceMedium: () => (
    <g>
      {["google / organic", "(direct) / none", "newsletter / email"].map((t, i) => (
        <g key={t}>
          <text className={c.label} x={10} y={18 + i * 16}>
            {t}
          </text>
          <rect className={c.accent} x={98} y={11 + i * 16} width={52 * (1 - i * 0.28)} height={8} rx={2} fillOpacity={1 - i * 0.2} />
        </g>
      ))}
    </g>
  ),
  campaigns: () => (
    <g>
      <path className={c.accent} d="M14 26 L34 18 V48 L14 40 Z" />
      <rect className={c.accent} x={8} y={26} width={8} height={14} rx={2} />
      <path className={c.ink} d="M40 26 C44 30 44 36 40 40 M45 21 C52 28 52 38 45 45" />
      <Tag x={64} y={8} text="utm_campaign" />
      <HBars x={64} y={28} w={86} values={[0.9, 0.62, 0.4]} h={6} gap={5} />
    </g>
  ),
  firstChannel: () => (
    <g>
      <Person x={20} y={44} />
      <path className={c.dashed} d="M32 36 C48 20 62 20 74 28" />
      <path className={c.accent} d="M72 24 L79 29 L71 32 Z" />
      <HBars x={84} y={14} w={66} values={[0.95, 0.6, 0.36, 0.22]} h={6} gap={5} />
    </g>
  ),
  aiReferrals: () => (
    <g>
      <path className={c.frame} d="M10 14 Q10 8 16 8 H46 Q52 8 52 14 V32 Q52 38 46 38 H26 L18 46 V38 H16 Q10 38 10 32 Z" />
      <rect className={c.accent} x={17} y={16} width={26} height={3} rx={1.5} />
      <rect className={c.soft} x={17} y={24} width={18} height={3} rx={1.5} />
      {["chatgpt", "perplexity", "gemini"].map((t, i) => (
        <g key={t}>
          <text className={c.label} x={64} y={17 + i * 16}>
            {t}
          </text>
          <rect className={c.accent} x={112} y={10 + i * 16} width={38 * (1 - i * 0.3)} height={8} rx={2} fillOpacity={1 - i * 0.22} />
        </g>
      ))}
    </g>
  ),
  channelsCompare: () => (
    <g>
      {[
        [0.9, 0.7],
        [0.5, 0.72],
        [0.66, 0.46],
        [0.3, 0.38],
      ].map(([now, before], i) => (
        <g key={i}>
          <rect className={c.soft} x={12 + i * 28} y={56 - 44 * before} width={10} height={44 * before} rx={1.5} />
          <rect className={c.accent} x={23 + i * 28} y={56 - 44 * now} width={10} height={44 * now} rx={1.5} />
        </g>
      ))}
      <path className={c.ink} d="M8 57 H122" />
      <Arrow tone="good" d="M132 30 L140 18 L148 30" />
      <Arrow tone="bad" d="M132 40 L140 52 L148 40" />
    </g>
  ),
};
