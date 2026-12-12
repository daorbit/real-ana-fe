export function boardLine(count: number): string {
  if (count === 0) return "Your board is empty";
  return count === 1 ? "1 widget on this board" : `${count} widgets on this board`;
}
