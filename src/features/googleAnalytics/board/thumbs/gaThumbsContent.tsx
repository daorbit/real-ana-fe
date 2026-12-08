import type { ReactElement } from "react";
import { Arrow, Columns, Frame, HBars, Lines, Page, Tag, c } from "@/features/googleAnalytics/board/thumbs/gaThumbParts";

function Bolt({ x, y }: { x: number; y: number }) {
  return <path className={c.accent} d={`M${x + 3} ${y} L${x - 2} ${y + 7} H${x + 2} L${x} ${y + 13} L${x + 6} ${y + 5} H${x + 2} Z`} />;
}

function Coin({ x, y, r = 7 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle className={c.accent} cx={x} cy={y} r={r} />
      <circle className={c.ink} cx={x} cy={y} r={r - 2.5} />
    </g>
  );
}

export const CONTENT_THUMBS: Record<string, () => ReactElement> = {
  events: () => (
    <g>
      {["page_view", "scroll", "click", "sign_up"].map((t, i) => (
        <g key={t}>
          <Bolt x={14} y={6 + i * 14} />
          <text className={c.label} x={26} y={15 + i * 14}>
            {t}
          </text>
          <rect className={c.accent} x={86} y={9 + i * 14} width={64 * (1 - i * 0.22)} height={7} rx={2} fillOpacity={1 - i * 0.18} />
        </g>
      ))}
    </g>
  ),
  keyEvents: () => (
    <g>
      <path className={c.ink} d="M20 58 V8" />
      <path className={c.good} d="M20 8 L44 14 L20 22 Z" />
      <HBars x={58} y={12} w={92} values={[0.92, 0.64, 0.4, 0.24]} h={7} gap={5} />
    </g>
  ),
  pages: () => (
    <g>
      <Page x={12} y={6} w={40} h={54} />
      <Lines x={18} y={18} w={26} rows={5} />
      <HBars x={64} y={10} w={86} values={[0.95, 0.7, 0.5, 0.32]} h={7} gap={6} />
    </g>
  ),
  pageTitles: () => (
    <g>
      <Page x={12} y={6} w={40} h={54} />
      <rect className={c.accent} x={18} y={14} width={24} height={5} rx={1.5} />
      <Lines x={18} y={26} w={26} rows={4} />
      {["Home", "Pricing", "Docs"].map((t, i) => (
        <g key={t}>
          <text className={c.label} x={64} y={18 + i * 16}>
            {t}
          </text>
          <rect className={c.accent} x={104} y={11 + i * 16} width={46 * (1 - i * 0.28)} height={8} rx={2} fillOpacity={1 - i * 0.2} />
        </g>
      ))}
    </g>
  ),
  landingPages: () => (
    <g>
      <Arrow d="M8 33 H38" />
      <path className={c.accent} d="M36 28 L44 33 L36 38 Z" />
      <Page x={48} y={6} w={40} h={54} />
      <rect className={c.soft} x={53} y={14} width={30} height={14} rx={2} />
      <Lines x={54} y={34} w={26} rows={3} />
      <HBars x={100} y={14} w={50} values={[0.95, 0.66, 0.42]} h={7} gap={6} />
    </g>
  ),
  pageEngagement: () => (
    <g>
      <Page x={12} y={6} w={40} h={54} />
      <Lines x={18} y={18} w={26} rows={5} />
      <path className={c.ink} d="M78 50 A28 28 0 0 1 134 50" />
      <path className={c.stroke} d="M78 50 A28 28 0 0 1 124 30" />
      <path className={c.stroke} d="M106 50 L120 34" />
      <circle className={c.accent} cx={106} cy={50} r={3.5} />
    </g>
  ),
  organicPages: () => (
    <g>
      <Page x={14} y={6} w={40} h={54} />
      <Lines x={20} y={18} w={26} rows={5} />
      <circle className={c.frame} cx={52} cy={40} r={13} />
      <circle className={c.stroke} cx={52} cy={40} r={9} />
      <path className={c.stroke} d="M59 47 L68 56" />
      <HBars x={84} y={12} w={66} values={[0.92, 0.66, 0.44, 0.28]} h={7} gap={5} />
    </g>
  ),
  scrollPages: () => (
    <g>
      <Page x={14} y={4} w={44} h={58} />
      <Lines x={20} y={14} w={28} rows={7} gap={6} />
      <rect className={c.soft} x={64} y={4} width={6} height={58} rx={3} />
      <rect className={c.accent} x={64} y={4} width={6} height={48} rx={3} />
      <text className={c.label} x={76} y={54}>
        90%
      </text>
      <Columns x={100} y={10} w={52} h={46} values={[0.95, 0.7, 0.52, 0.34]} />
    </g>
  ),
  notFoundPages: () => (
    <g>
      <Page x={14} y={6} w={44} h={54} />
      <path className={c.badStroke} d="M14 36 L24 32 L32 38 L42 31 L50 37 L58 33" />
      <text className={c.big} x={20} y={28}>
        404
      </text>
      <Lines x={20} y={44} w={30} rows={2} />
      {["/old-pricing", "/v1/setup"].map((t, i) => (
        <g key={t}>
          <text className={c.label} x={72} y={22 + i * 18}>
            {t}
          </text>
          <rect className={c.bad} x={72} y={26 + i * 18} width={70 - i * 24} height={4} rx={2} fillOpacity={0.7} />
        </g>
      ))}
    </g>
  ),
  leadEvents: () => (
    <g>
      <Frame x={12} y={6} w={52} h={54} />
      <rect className={c.faint} x={18} y={14} width={40} height={6} rx={2} />
      <rect className={c.faint} x={18} y={25} width={40} height={6} rx={2} />
      <rect className={c.accent} x={18} y={38} width={40} height={10} rx={3} />
      <circle className={c.good} cx={64} cy={10} r={7} />
      <path className={c.ink} d="M60.5 10 L63 12.5 L67.5 7.5" />
      <HBars x={80} y={12} w={70} values={[0.9, 0.62, 0.44, 0.26]} h={7} gap={5} />
    </g>
  ),
  revenueChannels: () => (
    <g>
      <Coin x={20} y={46} />
      <Coin x={20} y={36} />
      <Coin x={34} y={46} />
      <Columns x={52} y={8} w={98} h={50} values={[0.95, 0.62, 0.48, 0.3, 0.18]} />
    </g>
  ),
  products: () => (
    <g>
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          className={c.accent}
          x={12 + i * 11}
          y={8 + i * 13}
          width={96 - i * 22}
          height={10}
          rx={3}
          fillOpacity={1 - i * 0.2}
        />
      ))}
      <path className={c.frame} d="M124 22 H148 L145 46 H127 Z" />
      <path className={c.ink} d="M130 22 C130 14 142 14 142 22" />
      <circle className={c.accent} cx={131} cy={52} r={2.5} />
      <circle className={c.accent} cx={141} cy={52} r={2.5} />
    </g>
  ),
  paidCampaigns: () => (
    <g>
      <rect className={c.soft} x={20} y={30} width={22} height={28} rx={2} />
      <rect className={c.accent} x={48} y={10} width={22} height={48} rx={2} />
      <text className={c.label} x={22} y={26}>
        cost
      </text>
      <Arrow tone="good" d="M84 48 L104 30 L114 38 L140 14" />
      <path className={c.good} d="M134 12 L144 10 L142 20 Z" />
      <Tag x={92} y={48} text="ROAS 3.2×" />
    </g>
  ),
};
