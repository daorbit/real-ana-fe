import type { ReactElement } from "react";
import { Columns, Donut, Frame, HBars, Tag, c } from "@/features/googleAnalytics/board/thumbs/gaThumbParts";

function AdBadge({ x, y }: { x: number; y: number }) {
  return <Tag x={x} y={y} text="Ad" w={20} />;
}

function SearchBox({ x, y, w }: { x: number; y: number; w: number }) {
  return (
    <g>
      <rect className={c.frame} x={x} y={y} width={w} height={16} rx={8} />
      <circle className={c.ink} cx={x + 10} cy={y + 7.5} r={3.5} />
      <path className={c.ink} d={`M${x + 12.5} ${y + 10} L${x + 15} ${y + 12.5}`} />
    </g>
  );
}

export const ADS_THUMBS: Record<string, () => ReactElement> = {
  adsCampaigns: () => (
    <g>
      <Frame x={8} y={6} w={58} h={54} />
      <AdBadge x={14} y={12} />
      <rect className={c.accent} x={14} y={30} width={42} height={4} rx={2} />
      <rect className={c.faint} x={14} y={38} width={36} height={3} rx={1.5} />
      <rect className={c.faint} x={14} y={45} width={28} height={3} rx={1.5} />
      <Columns x={76} y={8} w={76} h={50} values={[0.92, 0.7, 0.5, 0.34]} />
    </g>
  ),
  adsAdGroups: () => (
    <g>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <path className={c.frame} d={`M${10 + i * 6} ${14 + i * 12} h14 l4 4 h26 v18 h-44 Z`} />
          <rect className={i === 2 ? c.accent : c.soft} x={14 + i * 6} y={22 + i * 12} width={20} height={4} rx={2} />
        </g>
      ))}
      <HBars x={84} y={12} w={66} values={[0.95, 0.64, 0.4, 0.24]} h={7} gap={5} />
    </g>
  ),
  adsKeywords: () => (
    <g>
      {[
        ["web analytics", 8, 8],
        ["ga4 alternative", 8, 26],
        ["privacy stats", 8, 44],
      ].map(([t, x, y], i) => (
        <g key={String(t)}>
          <rect className={i === 0 ? c.accent : c.soft} x={Number(x)} y={Number(y)} width={78} height={14} rx={7} />
          <text className={i === 0 ? c.onAccent : c.label} x={Number(x) + 8} y={Number(y) + 10}>
            {t}
          </text>
        </g>
      ))}
      <text className={c.label} x={100} y={14}>
        CPC
      </text>
      <Columns x={96} y={20} w={56} h={38} values={[0.9, 0.62, 0.4]} />
    </g>
  ),
  adsWastedQueries: () => (
    <g>
      <SearchBox x={8} y={8} w={92} />
      <rect className={c.faint} x={28} y={14} width={54} height={4} rx={2} />
      <circle className={c.bad} cx={112} cy={16} r={8} />
      <path className={c.ink} d="M108.5 12.5 L115.5 19.5 M115.5 12.5 L108.5 19.5" />
      <g>
        <circle className={c.bad} cx={24} cy={46} r={9} fillOpacity={0.85} />
        <text className={c.onAccent} x={24} y={49} textAnchor="middle">
          $
        </text>
      </g>
      <path className={c.badStroke} d="M40 38 C56 38 60 52 76 52" />
      <path className={c.bad} d="M74 47 L82 52 L74 57 Z" />
      <text className={c.label} x={92} y={50}>
        0 key events
      </text>
    </g>
  ),
  adsNetworks: () => (
    <g>
      <Donut cx={42} cy={33} r={22} parts={[0.55, 0.2, 0.15, 0.1]} width={9} />
      <SearchBox x={84} y={8} w={30} />
      <rect className={c.frame} x={120} y={8} width={30} height={16} rx={4} />
      <path className={c.accent} d="M131 12 L139 16 L131 20 Z" />
      <rect className={c.frame} x={84} y={30} width={30} height={26} rx={3} />
      <rect className={c.soft} x={88} y={34} width={22} height={10} rx={1.5} />
      <rect className={c.faint} x={88} y={48} width={16} height={3} rx={1.5} />
      <rect className={c.frame} x={120} y={30} width={30} height={26} rx={3} />
      <AdBadge x={125} y={37} />
    </g>
  ),
};
