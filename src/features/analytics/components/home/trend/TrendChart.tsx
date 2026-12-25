import { useState, type PointerEvent } from "react";
import { useElementSize } from "@mantine/hooks";
import { MapPoint } from "@/features/analytics/components/home/map/MapPoint";
import { dayLabel } from "@/features/analytics/lib/homeWeeks";
import { trendTick, trendValue, type HomeTrend } from "@/features/analytics/lib/homeTrends";
import { trendScale } from "@/features/analytics/lib/trendScale";
import classes from "@/features/analytics/components/home/trend/weekTrend.module.css";

const READOUT_TOP = 28;
const READOUT_ROOM = 210;
const ALL_DAYS_WIDTH = 560;

function TrendReadout({ trend, index }: { trend: HomeTrend; index: number }) {
  const name = trend.name.startsWith("Google") ? trend.name : trend.name.charAt(0).toLowerCase() + trend.name.slice(1);
  return (
    <>
      {dayLabel(trend.dates[index])}
      <br />
      <b>{trendValue(trend.now[index], trend.scale)}</b> {name}
      {trend.before && (
        <>
          <br />
          {trendValue(trend.before[index] ?? 0, trend.scale)} a week before
        </>
      )}
    </>
  );
}

export function TrendChart({ trend }: { trend: HomeTrend }) {
  const { ref, width, height } = useElementSize<HTMLDivElement>();
  const [spot, setSpot] = useState<number | null>(null);
  const scale = trendScale(trend, width, height);
  const { before, now, dates } = trend;
  const last = now.length - 1;
  const showsDay = (index: number) => width > ALL_DAYS_WIDTH || index % 2 === 0;

  const follow = (event: PointerEvent<SVGSVGElement>) =>
    setSpot(scale.nearest(event.clientX - event.currentTarget.getBoundingClientRect().left));

  return (
    <div className={classes.plot}>
      <div className={classes.legend}>
        <span>Last 7 days</span>
        {before && <span data-previous>7 days before</span>}
      </div>
      <div ref={ref} className={classes.area}>
        {width > 0 && (
          <svg
            role="img"
            aria-label={`${trend.name}: ${now.map((value, i) => `${dayLabel(dates[i])} ${trendValue(value, trend.scale)}`).join(", ")}`}
            onPointerMove={follow}
            onPointerDown={follow}
            onPointerLeave={() => setSpot(null)}
          >
            {scale.ticks.map((tick) => (
              <g key={tick} className={classes.tick}>
                <line x1={scale.axis} x2={width} y1={scale.y(tick)} y2={scale.y(tick)} />
                <text x={scale.axis - 10} y={scale.y(tick) + 4} textAnchor="end">
                  {trendTick(tick, trend.scale)}
                </text>
              </g>
            ))}
            <path className={classes.shade} d={scale.area(now)} />
            {before && <path className={classes.before} d={scale.line(before)} />}
            <path className={classes.line} d={scale.line(now)} />
            {spot !== null && (
              <g className={classes.spot}>
                <line x1={scale.x(spot)} x2={scale.x(spot)} y1={8} y2={scale.bottom} />
                {before && <circle cx={scale.x(spot)} cy={scale.y(before[spot] ?? 0)} r={4} />}
              </g>
            )}
            {now.map((value, i) => (
              <g key={dates[i]} className={classes.day}>
                <circle
                  cx={scale.x(i)}
                  cy={scale.y(value)}
                  r={i === spot ? 5.5 : 3.5}
                  data-spot={i === spot || undefined}
                />
                {showsDay(i) && (
                  <text x={scale.x(i)} y={height - 4} textAnchor={i === last ? "end" : "middle"}>
                    {dayLabel(dates[i])}
                  </text>
                )}
              </g>
            ))}
          </svg>
        )}
        {spot !== null && spot <= last && (
          <MapPoint at={[scale.x(spot), READOUT_TOP]}>
            <div className={classes.readout} data-side={scale.x(spot) + READOUT_ROOM > width ? "left" : "right"}>
              <TrendReadout trend={trend} index={spot} />
            </div>
          </MapPoint>
        )}
      </div>
    </div>
  );
}
