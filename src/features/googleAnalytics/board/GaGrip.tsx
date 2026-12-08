const DOTS = [4, 10, 16];

export function GaGrip({ className }: { className?: string }) {
  return (
    <svg className={className} width="10" height="16" viewBox="0 0 12 20" fill="currentColor" aria-hidden>
      {DOTS.map((y) => (
        <g key={y}>
          <circle cx="3" cy={y} r="1.6" />
          <circle cx="9" cy={y} r="1.6" />
        </g>
      ))}
    </svg>
  );
}
