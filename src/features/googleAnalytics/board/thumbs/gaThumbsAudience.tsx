import type { ReactElement } from "react";
import { Columns, Donut, Globe, HBars, Laptop, Person, Phone, Pin, Window, c } from "@/features/googleAnalytics/board/thumbs/gaThumbParts";

function Pulse({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle className={c.pulse} cx={x} cy={y} r={8} />
      <circle className={c.good} cx={x} cy={y} r={3.5} />
    </g>
  );
}

function Tablet({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect className={c.frame} x={x} y={y} width={22} height={30} rx={3} />
      <rect className={c.soft} x={x + 2.5} y={y + 3} width={17} height={24} rx={1} />
    </g>
  );
}

export const AUDIENCE_THUMBS: Record<string, () => ReactElement> = {
  cityScreens: () => (
    <g>
      <path
        className={c.soft}
        d="M8 58 V40 H18 V28 H28 V36 H34 V18 H46 V34 H52 V26 H62 V44 H70 V32 H78 V58 Z"
      />
      {[22, 38, 40, 56].map((x, i) => (
        <rect key={i} className={c.accent} x={x} y={i % 2 ? 24 : 42} width={3} height={3} />
      ))}
      <path className={c.ink} d="M6 58 H80" />
      <HBars x={90} y={10} w={60} values={[0.95, 0.72, 0.5, 0.36, 0.22]} h={6} gap={4} />
    </g>
  ),
  countries: () => (
    <g>
      <Globe cx={36} cy={33} r={25} />
      <Pin x={30} y={28} />
      <Pin x={48} y={40} s={0.75} />
      <HBars x={76} y={12} w={74} values={[0.92, 0.66, 0.44, 0.28]} h={7} gap={5} />
    </g>
  ),
  regions: () => (
    <g>
      <path className={c.soft} d="M12 20 L30 10 L52 14 L66 28 L60 48 L40 58 L20 52 L10 36 Z" />
      <path className={c.ink} d="M30 10 L34 30 L60 48 M34 30 L10 36" />
      <Pin x={44} y={30} />
      <HBars x={78} y={12} w={72} values={[0.9, 0.64, 0.46, 0.3]} h={7} gap={5} />
    </g>
  ),
  languages: () => (
    <g>
      <path className={c.accent} d="M10 12 H54 V38 H28 L18 46 V38 H10 Z" />
      <text className={c.onAccent} x={22} y={29}>
        Aa
      </text>
      <path className={c.soft} d="M38 30 H74 V54 H66 V62 L58 54 H38 Z" />
      <text className={c.label} x={48} y={46}>
        अ文
      </text>
      <HBars x={88} y={14} w={62} values={[0.9, 0.56, 0.36, 0.22]} h={6} gap={5} />
    </g>
  ),
  devices: () => (
    <g>
      <Laptop x={12} y={14} w={46} />
      <Tablet x={66} y={22} />
      <Phone x={94} y={30} h={26} />
      <Donut cx={134} cy={33} r={14} parts={[0.6, 0.32, 0.08]} width={6} />
    </g>
  ),
  browsers: () => (
    <g>
      <Window x={8} y={6} w={86} h={54} tabs={3} />
      <rect className={c.soft} x={14} y={22} width={74} height={8} rx={4} />
      <rect className={c.faint} x={14} y={36} width={60} height={3} rx={1.5} />
      <rect className={c.faint} x={14} y={43} width={48} height={3} rx={1.5} />
      <HBars x={104} y={14} w={46} values={[0.95, 0.62, 0.4, 0.24]} h={6} gap={5} />
    </g>
  ),
  operatingSystems: () => (
    <g>
      <g>
        <rect className={c.accent} x={14} y={10} width={14} height={14} rx={1.5} />
        <rect className={c.accent} x={30} y={10} width={14} height={14} rx={1.5} fillOpacity={0.8} />
        <rect className={c.accent} x={14} y={26} width={14} height={14} rx={1.5} fillOpacity={0.8} />
        <rect className={c.accent} x={30} y={26} width={14} height={14} rx={1.5} fillOpacity={0.6} />
      </g>
      <path className={c.soft} d="M60 24 C60 14 76 14 76 24 V40 H60 Z" />
      <circle className={c.accent} cx={64} cy={22} r={1.5} />
      <circle className={c.accent} cx={72} cy={22} r={1.5} />
      <Donut cx={124} cy={33} r={20} parts={[0.48, 0.3, 0.14, 0.08]} width={8} />
    </g>
  ),
  screens: () => (
    <g>
      <rect className={c.frame} x={8} y={8} width={70} height={46} rx={3} />
      <rect className={c.soft} x={14} y={14} width={46} height={32} rx={2} />
      <rect className={c.frame} x={60} y={28} width={16} height={28} rx={2.5} />
      <text className={c.label} x={18} y={34}>
        1920×1080
      </text>
      <HBars x={92} y={12} w={58} values={[0.92, 0.7, 0.46, 0.3]} h={7} gap={5} />
    </g>
  ),
  platforms: () => (
    <g>
      <Globe cx={32} cy={33} r={20} />
      <Phone x={64} y={18} h={32} />
      <rect className={c.soft} x={90} y={18} width={16} height={32} rx={3} />
      <Donut cx={134} cy={33} r={14} parts={[0.7, 0.2, 0.1]} width={6} />
    </g>
  ),
  age: () => (
    <g>
      <Columns x={10} y={6} w={140} h={46} values={[0.35, 0.95, 0.75, 0.5, 0.3, 0.16]} highlight={1} />
      {["18", "25", "35", "45", "55", "65+"].map((t, i) => (
        <text key={t} className={c.label} x={18 + i * 23.3} y={63} textAnchor="middle">
          {t}
        </text>
      ))}
    </g>
  ),
  gender: () => (
    <g>
      <Person x={40} y={50} s={1.6} />
      <Person x={76} y={50} s={1.6} tone="soft" />
      <Donut cx={128} cy={33} r={18} parts={[0.56, 0.44]} width={8} />
    </g>
  ),
  weekdays: () => (
    <g>
      <rect className={c.frame} x={8} y={6} width={144} height={56} rx={5} />
      <path className={c.ink} d="M8 18 H152" />
      {["M", "T", "W", "T", "F", "S", "S"].map((t, i) => (
        <text key={i} className={c.label} x={20 + i * 20} y={15} textAnchor="middle">
          {t}
        </text>
      ))}
      <Columns x={10} y={22} w={140} h={36} values={[0.7, 0.85, 0.92, 0.8, 0.6, 0.3, 0.25]} highlight={2} />
    </g>
  ),
  hours: () => (
    <g>
      <circle className={c.frame} cx={30} cy={33} r={22} />
      <path className={c.stroke} d="M30 33 V18 M30 33 L40 39" />
      <circle className={c.accent} cx={30} cy={33} r={2.5} />
      <Columns x={62} y={8} w={90} h={50} values={[0.1, 0.08, 0.2, 0.45, 0.8, 0.95, 0.7, 0.85, 0.6, 0.35]} highlight={5} />
    </g>
  ),
  activeNow: () => (
    <g>
      <Pulse x={22} y={22} />
      <text className={c.big} x={36} y={28}>
        18
      </text>
      <text className={c.label} x={14} y={46}>
        active now
      </text>
      <Columns x={80} y={10} w={72} h={46} values={[0.4, 0.55, 0.3, 0.7, 0.5, 0.85, 0.6, 0.95]} />
    </g>
  ),
  activeCountries: () => (
    <g>
      <Globe cx={40} cy={33} r={25} />
      <Pulse x={32} y={26} />
      <Pulse x={52} y={40} />
      <HBars x={80} y={14} w={70} values={[0.9, 0.6, 0.38, 0.22]} h={6} gap={5} />
    </g>
  ),
  activeDevices: () => (
    <g>
      <Laptop x={12} y={16} w={48} />
      <Phone x={72} y={24} h={30} />
      <Pulse x={60} y={14} />
      <HBars x={102} y={18} w={48} values={[0.9, 0.5, 0.2]} h={7} gap={6} />
    </g>
  ),
};
