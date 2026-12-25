import type { Title } from "@/types/watch-order";

export function compareRelease(a: Title, b: Title) {
  return a.year - b.year || a.releaseOrder - b.releaseOrder;
}

export function compareChronology(a: Title, b: Title) {
  return (a.chronoOrder ?? a.releaseOrder) - (b.chronoOrder ?? b.releaseOrder) || compareRelease(a, b);
}
