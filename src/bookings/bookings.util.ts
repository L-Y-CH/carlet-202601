export function excludeFromHourRange(
  [start, end]: [number, number],
  exclude: number[],
): Set<number> {
  const set = new Set<number>();

  for (let i = start; i < end; i++) {
    set.add(i);
  }

  for (const e of exclude) {
    set.delete(e);
  }

  return set;
}
