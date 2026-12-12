import { useMemo } from "react";
import { useGaBoard } from "@/features/googleAnalytics/board/GaBoardContext";
import { useGaOverviewData } from "@/features/googleAnalytics/widgets/useGaWidgetData";
import { summarySentences } from "@/features/googleAnalytics/insights/gaSummary";
import { findMovers, hasPreviousData, type GaMover } from "@/features/googleAnalytics/insights/gaMovers";
import { GaMoverCard } from "@/features/googleAnalytics/insights/GaMoverCard";
import { summaryQuestion } from "@/features/googleAnalytics/quantalog/gaOrbitQuestions";
import { AskOrbitButton } from "@/features/orbit/components/AskOrbitButton";
import classes from "@/features/googleAnalytics/insights/gaInsights.module.css";

function moverText(mover: GaMover): string {
  const change = mover.change === null ? "new" : `${mover.change > 0 ? "+" : ""}${Math.round(mover.change)}%`;
  return `${mover.dimensionLabel} ${mover.key} ${change} (${mover.current} vs ${mover.previous} ${mover.unit})`;
}

export function GaInsights() {
  const { source, reports, filterBy } = useGaBoard();
  const overview = useGaOverviewData(source);
  const sentences = useMemo(
    () => (overview.data ? summarySentences(overview.data, Boolean(source.filter)) : []),
    [overview.data, source.filter],
  );
  const movers = useMemo(() => findMovers(reports.data), [reports.data]);
  const comparable = useMemo(() => hasPreviousData(reports.data), [reports.data]);
  const question = useMemo(
    () => (sentences.length ? summaryQuestion(sentences, movers.map(moverText), source.period) : null),
    [sentences, movers, source.period],
  );

  if (sentences.length === 0 && movers.length === 0) return null;

  return (
    <section className={classes.insights} aria-label="Summary">
      {sentences.length > 0 && (
        <div className={classes.summary}>
          <div className={classes.summaryText}>
            <span className={classes.eyebrow}>{source.period}</span>
            <p className={classes.lead}>{sentences[0]}</p>
            {sentences.length > 1 && <p className={classes.rest}>{sentences.slice(1).join(" ")}</p>}
            {!comparable && (
              <p className={classes.note}>GA4 has no data for the period before, so changes will show once there is some to compare.</p>
            )}
          </div>
          {question && (
            <div className={classes.summaryAction}>
              <AskOrbitButton question={question} label="Ask Orbit what to do" size="sm" />
            </div>
          )}
        </div>
      )}
      {movers.length > 0 && (
        <div className={classes.changes}>
          <div className={classes.changesHead}>
            <span className={classes.eyebrow}>What changed since the period before</span>
            {filterBy && <span className={classes.changesHint}>Select one to filter the page</span>}
          </div>
          <div className={classes.movers} data-count={movers.length}>
            {movers.map((mover) => (
              <GaMoverCard
                key={`${mover.dimension}:${mover.key}`}
                mover={mover}
                onPick={filterBy ? () => filterBy(mover.dimension, mover.key) : undefined}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
