import { useState } from "react";

export function useSettled<T>(value: T, changing: boolean): T {
  const [settled, setSettled] = useState(value);
  if (!changing && settled !== value) {
    setSettled(value);
    return value;
  }
  return settled;
}
