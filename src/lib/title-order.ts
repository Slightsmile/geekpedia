import type { Franchise, Title } from "@/types/watch-order";

export function compareRelease(a: Title, b: Title) {
  return a.year - b.year || a.releaseOrder - b.releaseOrder;
}

export function compareChronology(a: Title, b: Title) {
  return (a.chronoOrder ?? a.releaseOrder) - (b.chronoOrder ?? b.releaseOrder) || compareRelease(a, b);
}

export function inCollection(title: Title, slug: string) {
  return title.collection === slug || (title.alsoInCollections?.includes(slug) ?? false);
}

export function timelineFor(franchise: Franchise, title: Title) {
  return franchise.timelines?.find((timeline) => timeline.slug === title.timeline)
    ?? franchise.timelines?.find((timeline) => timeline.titleIds?.includes(title.id))
    ?? franchise.timelines?.find((timeline) => timeline.collections?.some((slug) => inCollection(title, slug)))
    ?? franchise.timelines?.find((timeline) => timeline.slug === "main");
}

export function loreSections(franchise: Franchise, titles: Title[]) {
  const compare = franchise.hasChronoOrder ? compareChronology : compareRelease;
  if (!franchise.timelines) return [{ label: "", titles: [...titles].sort(compare) }];

  const byTimeline = new Map<string, Title[]>();
  for (const title of titles) {
    const slug = timelineFor(franchise, title)?.slug ?? "main";
    const group = byTimeline.get(slug);
    if (group) group.push(title);
    else byTimeline.set(slug, [title]);
  }

  return franchise.timelines.map((timeline) => ({
    label: timeline.label,
    titles: (byTimeline.get(timeline.slug) ?? []).sort(
      timeline.order === "release" ? compareRelease : timeline.order === "chrono" ? compareChronology : compare,
    ),
  })).filter((section) => section.titles.length > 0);
}
