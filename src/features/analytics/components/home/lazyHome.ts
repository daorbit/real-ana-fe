import { lazy } from "react";

const loadBoard = () => import("@/features/analytics/components/home/HomeBoard");
const loadCanvas = () => import("@/features/analytics/components/home/map/WorldCanvas");

export const HomeBoard = lazy(() => loadBoard().then((module) => ({ default: module.HomeBoard })));
export const WorldCanvas = lazy(() => loadCanvas().then((module) => ({ default: module.WorldCanvas })));

export function preloadHome() {
  loadBoard().catch(() => undefined);
  loadCanvas().catch(() => undefined);
}
