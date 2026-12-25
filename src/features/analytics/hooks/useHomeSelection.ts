import { useCallback, useEffect, useMemo, useState } from "react";
import { isCountry } from "@/features/analytics/lib/homeMetrics";
import type { HomeDay, HomeVisit } from "@/shared/types";

export type HomeMetric = "live" | "visitors" | "clicks" | "ga";

const REPLAY_STEP_MS = 1600;

export function useHomeSelection(day: HomeDay, live: boolean, onLiveEnd: () => void) {
  const [picked, setPicked] = useState<HomeMetric>("visitors");
  const metric: HomeMetric = live ? "live" : picked;
  const [hour, setHour] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [visit, setVisit] = useState<HomeVisit | null>(null);
  const [focus, setFocus] = useState<{ code: string | null; key: number }>({ code: null, key: 0 });

  const activeHours = useMemo(
    () => [...new Set(day.hours.map((cell) => cell.hour))].sort((a, b) => a - b),
    [day.hours],
  );

  const pickMetric = useCallback(
    (next: HomeMetric) => {
      setPicked(next);
      onLiveEnd();
    },
    [onLiveEnd],
  );

  useEffect(() => {
    if (!live) return;
    setPlaying(false);
    setHour(null);
    setVisit(null);
    setFocus((last) => (last.code ? { code: null, key: last.key + 1 } : last));
  }, [live]);

  const focusOn = useCallback((code: string | null) => {
    setFocus((last) => ({ code, key: last.key + 1 }));
    if (!code) setVisit(null);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => {
      const next = activeHours.find((h) => hour !== null && h > hour);
      setHour(next ?? null);
      if (next === undefined) setPlaying(false);
    }, REPLAY_STEP_MS);
    return () => window.clearTimeout(id);
  }, [playing, hour, activeHours]);

  const chooseMetric = useCallback((next: HomeMetric) => {
    pickMetric(next);
    setPlaying(false);
    setHour(null);
    setVisit(null);
  }, [pickMetric]);

  const chooseCountry = useCallback(
    (code: string | null) => {
      setPlaying(false);
      setHour(null);
      setVisit(null);
      focusOn(code);
    },
    [focusOn],
  );

  const chooseHour = useCallback(
    (next: number) => {
      setPlaying(false);
      setVisit(null);
      pickMetric("visitors");
      setHour(next >= day.hour ? null : next);
    },
    [day.hour, pickMetric],
  );

  const clearHour = useCallback(() => {
    setPlaying(false);
    setHour(null);
    setVisit(null);
  }, []);

  const chooseVisit = useCallback(
    (next: HomeVisit) => {
      setPlaying(false);
      setHour(null);
      pickMetric("visitors");
      setVisit(next);
      setFocus((last) => ({ code: isCountry(next.country) ? next.country : null, key: last.key + 1 }));
    },
    [pickMetric],
  );

  const toggleReplay = useCallback(() => {
    setVisit(null);
    if (playing) {
      setPlaying(false);
      return;
    }
    const first = activeHours.find((h) => hour === null || h > hour) ?? activeHours[0];
    if (first === undefined) return;
    pickMetric("visitors");
    if (focus.code) focusOn(null);
    setHour(first);
    setPlaying(true);
  }, [playing, hour, activeHours, focus.code, focusOn, pickMetric]);

  return {
    metric, hour, playing, visit, focus,
    chooseMetric, chooseHour, clearHour, chooseCountry, chooseVisit, toggleReplay, focusOn,
  };
}

export type HomeSelection = ReturnType<typeof useHomeSelection>;
