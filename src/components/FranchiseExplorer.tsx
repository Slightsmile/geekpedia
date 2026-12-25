"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Franchise, MediaType } from "@/types/watch-order";
import { WatchModeToggle, type ViewMode } from "@/components/WatchModeToggle";
import { TitleCard, typeMeta } from "@/components/TitleCard";
import { ProgressTracker } from "@/components/ProgressTracker";
import { StatsBar } from "@/components/StatsBar";
import { useProgress } from "@/lib/use-progress";
import { compareChronology, compareRelease, inCollection, loreSections } from "@/lib/title-order";

type TypeFilter = "movies" | "shows" | "specials" | "games";
type Layout = "list" | "grid";

const typeFilterMeta: Record<TypeFilter, { label: string; color: string }> = {
  movies: { label: "Movies", color: typeMeta.movie.color },
  shows: { label: "Shows", color: typeMeta.show.color },
  specials: { label: "Specials", color: typeMeta.special.color },
  games: { label: "Games", color: typeMeta.game.color },
};

const VALID_MODES: ViewMode[] = ["noob", "geek", "lore"];

export function FranchiseExplorer({ franchise }: { franchise: Franchise }) {
  const searchParams = useSearchParams();
  const modeParam = searchParams.get("mode");
  const mode = VALID_MODES.find((value) => value === modeParam) ?? "noob";
  const [typeFilters, setTypeFilters] = useState<Set<TypeFilter>>(new Set());
  const [mcuOnly, setMcuOnly] = useState(false);
  const [nonMcuOnly, setNonMcuOnly] = useState(false);
  const [canonOnly, setCanonOnly] = useState(false);
  const [nonCanonOnly, setNonCanonOnly] = useState(false);
  const [middleOnly, setMiddleOnly] = useState(false);
  const [layout, setLayout] = useState<Layout>("list");
  const [collectionFilter, setCollectionFilter] = useState<string | null>(null);
  const [roadTo, setRoadTo] = useState<string | null>(null);
  const [spotlight, setSpotlight] = useState<string | null>(null);
  const { watched, toggle, reset, hydrated } = useProgress(franchise.slug);

  const isSpecialType = (t: MediaType) => t === "special" || t === "short";

  const availableTypeFilters = useMemo(() => {
    const present = new Set(franchise.titles.filter((t) => mode === "lore" || (mode === "noob" ? t.tier === "essential" : t.tier !== "extended")).map((t) => t.type));
    const filters: TypeFilter[] = [];
    if (present.has("movie")) filters.push("movies");
    if (present.has("show")) filters.push("shows");
    if (present.has("special") || present.has("short")) filters.push("specials");
    if (present.has("game")) filters.push("games");
    return filters;
  }, [franchise.titles, mode]);

  const sortedByRelease = useMemo(
    () => [...franchise.titles].sort(compareRelease),
    [franchise]
  );
  const sortedByChrono = useMemo(
    () => [...franchise.titles].sort(compareChronology),
    [franchise]
  );

  const visibleTitles = useMemo(() => {
    if (roadTo) {
      const mcuOnlySlug = `${roadTo}-mcu-only`;
      const hasMcuOnlyVariant = franchise.roadToEvents?.some((e) => e.slug === mcuOnlySlug);
      const effectiveRoadTo = mcuOnly && hasMcuOnlyVariant ? mcuOnlySlug : roadTo;
      const base = mode === "lore" && franchise.hasChronoOrder ? sortedByChrono : sortedByRelease;
      let list = base.filter((t) => t.roadTo?.includes(effectiveRoadTo) && (!mcuOnly || !t.nonMcuCanon));
      if (nonMcuOnly) {
        list = list.filter((t) => t.nonMcuCanon);
      }
      return list;
    }
    let list = sortedByRelease;
    if (mode === "noob") {
      list = list.filter((t) => t.tier === "essential");
    } else if (mode !== "lore") {
      list = list.filter((t) => t.tier !== "extended");
    }
    if (typeFilters.size > 0) {
      list = list.filter((t) => {
        if (typeFilters.has("movies") && t.type === "movie") return true;
        if (typeFilters.has("shows") && t.type === "show") return true;
        if (typeFilters.has("games") && t.type === "game") return true;
        if (typeFilters.has("specials") && isSpecialType(t.type)) return true;
        return false;
      });
    }
    if (mcuOnly) {
      list = list.filter((t) => !t.nonMcuCanon);
    }
    if (nonMcuOnly) {
      list = list.filter((t) => t.nonMcuCanon);
    }
    if (canonOnly) {
      list = list.filter((t) => !t.nonCanon);
    }
    if (nonCanonOnly) {
      list = list.filter((t) => t.nonCanon);
    }
    if (middleOnly && franchise.canonToggle?.middleButton) {
      const collection = franchise.canonToggle.middleButton.collection;
      list = list.filter((t) => inCollection(t, collection));
    }
    if (collectionFilter) {
      list = list.filter((t) => inCollection(t, collectionFilter));
    }
    return list;
  }, [mode, typeFilters, mcuOnly, nonMcuOnly, canonOnly, nonCanonOnly, middleOnly, collectionFilter, roadTo, sortedByRelease, sortedByChrono, franchise.hasChronoOrder, franchise.canonToggle, franchise.roadToEvents]);

  const sections = useMemo(() => mode === "lore" && !roadTo
    ? loreSections(franchise, visibleTitles)
    : [{ label: "", titles: visibleTitles }], [mode, roadTo, franchise, visibleTitles]);

  const handleResume = () => {
    const next = sections.flatMap((section) => section.titles).find((t) => !watched.has(t.id));
    if (next) {
      setSpotlight(`Resume with: ${next.name} (${next.year})`);
    } else {
      setSpotlight("You've watched everything in this list. Nice.");
    }
  };

  const handleRandomize = () => {
    const unwatched = visibleTitles.filter((t) => !watched.has(t.id));
    if (unwatched.length === 0) {
      setSpotlight("Nothing left unwatched here — try Lore Master mode for more.");
      return;
    }
    const pick = unwatched[Math.floor(Math.random() * unwatched.length)];
    setSpotlight(`Tonight's pick: ${pick.name} (${pick.year})`);
  };

  return (
    <div className={`mx-auto px-5 pb-24 ${layout === "grid" ? "max-w-5xl" : "max-w-3xl"}`}>
      <div className="flex flex-col gap-6 py-8 sm:py-10">
        <WatchModeToggle
          mode={mode}
          onChange={(m) => {
            setRoadTo(null);
            setSpotlight(null);
            setTypeFilters(new Set());
            const url = new URL(window.location.href);
            url.searchParams.set("mode", m);
            window.history.replaceState(null, "", url);
          }}
          accent={franchise.accent.primary}
          loreSubtitle={franchise.timelines ? "By Continuity" : franchise.hasChronoOrder ? "Chronological Order" : "Full Catalog"}
        />

        {franchise.slug === "mcu" && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setMcuOnly((v) => !v);
                setNonMcuOnly(false);
              }}
              className={`rounded-2xl border px-4 py-3 text-left transition-all ${
                mcuOnly ? "border-transparent shadow-lg" : "border-border bg-bg-card hover:border-border/40"
              }`}
              style={mcuOnly ? { backgroundColor: `${franchise.accent.primary}1a`, borderColor: franchise.accent.primary } : undefined}
            >
              <div className="flex items-center gap-2">
                <span aria-hidden>🅼</span>
                <span className="font-display text-lg leading-none">Only MCU</span>
              </div>
              <p className="mt-1 text-sm font-semibold" style={mcuOnly ? { color: franchise.accent.primary } : undefined}>
                MCU canon only
              </p>
              <p className="mt-0.5 text-xs text-text-dim">Hides Fox X-Men, Sony Spider-Man/Venom, and other non-MCU-canon content — combine with Geek or Lore Master.</p>
            </button>
            <button
              type="button"
              onClick={() => {
                setNonMcuOnly((v) => !v);
                setMcuOnly(false);
              }}
              className={`rounded-2xl border px-4 py-3 text-left transition-all ${
                nonMcuOnly ? "border-transparent shadow-lg" : "border-border bg-bg-card hover:border-border/40"
              }`}
              style={nonMcuOnly ? { backgroundColor: `${franchise.accent.primary}1a`, borderColor: franchise.accent.primary } : undefined}
            >
              <div className="flex items-center gap-2">
                <span aria-hidden>🦇</span>
                <span className="font-display text-lg leading-none">Non-MCU</span>
              </div>
              <p className="mt-1 text-sm font-semibold" style={nonMcuOnly ? { color: franchise.accent.primary } : undefined}>
                Legacy &amp; adjacent only
              </p>
              <p className="mt-0.5 text-xs text-text-dim">Fox X-Men, Sony Spider-Man/Venom, Blade, Ghost Rider, and other pre-MCU or adjacent content.</p>
            </button>
          </div>
        )}

        {franchise.canonToggle && (
          <div className={`grid gap-2 ${franchise.canonToggle.middleButton ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2"}`}>
            <button
              type="button"
              onClick={() => {
                setCanonOnly((v) => !v);
                setNonCanonOnly(false);
                setMiddleOnly(false);
              }}
              className={`rounded-2xl border px-4 py-3 text-left transition-all ${
                canonOnly ? "border-transparent shadow-lg" : "border-border bg-bg-card hover:border-border/40"
              }`}
              style={canonOnly ? { backgroundColor: `${franchise.accent.primary}1a`, borderColor: franchise.accent.primary } : undefined}
            >
              <div className="flex items-center gap-2">
                <span aria-hidden>🧬</span>
                <span className="font-display text-lg leading-none">{franchise.canonToggle.canonLabel}</span>
              </div>
              <p className="mt-0.5 text-xs text-text-dim">{franchise.canonToggle.canonDescription}</p>
            </button>
            {franchise.canonToggle.middleButton && (
              <button
                type="button"
                onClick={() => {
                  setMiddleOnly((v) => !v);
                  setCanonOnly(false);
                  setNonCanonOnly(false);
                }}
                className={`rounded-2xl border px-4 py-3 text-left transition-all ${
                  middleOnly ? "border-transparent shadow-lg" : "border-border bg-bg-card hover:border-border/40"
                }`}
                style={middleOnly ? { backgroundColor: `${franchise.accent.primary}1a`, borderColor: franchise.accent.primary } : undefined}
              >
                <div className="flex items-center gap-2">
                  <span aria-hidden>🕵️</span>
                  <span className="font-display text-lg leading-none">{franchise.canonToggle.middleButton.label}</span>
                </div>
                <p className="mt-0.5 text-xs text-text-dim">{franchise.canonToggle.middleButton.description}</p>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setNonCanonOnly((v) => !v);
                setCanonOnly(false);
                setMiddleOnly(false);
              }}
              className={`rounded-2xl border px-4 py-3 text-left transition-all ${
                nonCanonOnly ? "border-transparent shadow-lg" : "border-border bg-bg-card hover:border-border/40"
              }`}
              style={nonCanonOnly ? { backgroundColor: `${franchise.accent.primary}1a`, borderColor: franchise.accent.primary } : undefined}
            >
              <div className="flex items-center gap-2">
                <span aria-hidden>🎬</span>
                <span className="font-display text-lg leading-none">{franchise.canonToggle.nonCanonLabel}</span>
              </div>
              <p className="mt-0.5 text-xs text-text-dim">{franchise.canonToggle.nonCanonDescription}</p>
            </button>
          </div>
        )}

        {franchise.roadToEvents && franchise.roadToEvents.length > 0 && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {franchise.roadToEvents
              .filter((event) => !event.slug.endsWith("-mcu-only"))
              .map((event) => {
                const active = roadTo === event.slug;
                return (
                  <button
                    key={event.slug}
                    type="button"
                    onClick={() => {
                      setSpotlight(null);
                      setRoadTo(active ? null : event.slug);
                    }}
                    className={`rounded-2xl border px-4 py-3 text-left transition-all ${
                      active ? "border-transparent shadow-lg" : "border-border bg-bg-card hover:border-border/40"
                    }`}
                    style={active ? { backgroundColor: `${franchise.accent.primary}1a`, borderColor: franchise.accent.primary } : undefined}
                  >
                    <div className="flex items-center gap-2">
                      <span aria-hidden>🛡️</span>
                      <span className="font-display text-lg leading-none">{event.label}</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold" style={active ? { color: franchise.accent.primary } : undefined}>
                      Story build-up
                    </p>
                    <p className="mt-0.5 text-xs text-text-dim">{event.description}</p>
                  </button>
                );
              })}
          </div>
        )}

        {franchise.collections && franchise.collections.length > 0 && franchise.collectionsDisplay === "buttons" && (
          <div
            className={`grid grid-cols-1 gap-2 ${
              franchise.collections.length >= 3 ? "sm:grid-cols-3" : franchise.collections.length === 2 ? "sm:grid-cols-2" : ""
            }`}
          >
            {franchise.collections.map((c) => {
              const active = collectionFilter === c.slug;
              return (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => setCollectionFilter(active ? null : c.slug)}
                  className={`rounded-2xl border px-4 py-3 text-left transition-all ${
                    active ? "border-transparent shadow-lg" : "border-border bg-bg-card hover:border-border/40"
                  }`}
                  style={active ? { backgroundColor: `${franchise.accent.primary}1a`, borderColor: franchise.accent.primary } : undefined}
                >
                  <span className="font-display text-lg leading-none">{c.label}</span>
                  <p className="mt-1 text-xs text-text-dim">{c.description}</p>
                </button>
              );
            })}
          </div>
        )}

        {franchise.collections && franchise.collections.length > 0 && franchise.collectionsDisplay !== "buttons" && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCollectionFilter(null)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                collectionFilter === null ? "border-transparent text-white" : "border-border text-text-dim hover:text-text"
              }`}
              style={collectionFilter === null ? { backgroundColor: franchise.accent.primary } : undefined}
            >
              All Collections
            </button>
            {franchise.collections.map((c) => {
              const active = collectionFilter === c.slug;
              return (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => setCollectionFilter(active ? null : c.slug)}
                  title={c.description}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active ? "border-transparent text-white" : "border-border text-text-dim hover:text-text"
                  }`}
                  style={active ? { backgroundColor: franchise.accent.primary } : undefined}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap gap-2 text-xs">
          {availableTypeFilters.length > 1 && (
            <button
              onClick={() => setTypeFilters(new Set())}
              title="Show all media types"
              className={`rounded-full border px-3 py-1.5 font-semibold transition-colors ${
                typeFilters.size === 0 ? "border-transparent text-white" : "border-border text-text-dim hover:text-text"
              }`}
              style={typeFilters.size === 0 ? { backgroundColor: franchise.accent.primary } : undefined}
            >
              All
            </button>
          )}
          {availableTypeFilters.map((f) => {
            const meta = typeFilterMeta[f];
            const active = typeFilters.has(f);
            return (
              <button
                key={f}
                onClick={() =>
                  setTypeFilters((prev) => {
                    const next = new Set(prev);
                    if (next.has(f)) {
                      next.delete(f);
                    } else {
                      next.add(f);
                    }
                    return next;
                  })
                }
                title="Click to toggle this type in the filter"
                className={`rounded-full border px-3 py-1.5 font-semibold transition-colors ${
                  active ? "border-transparent text-white" : "border-border text-text-dim hover:text-text"
                }`}
                style={active ? { backgroundColor: meta.color } : undefined}
              >
                {meta.label}
              </button>
            );
          })}
          <div className="ml-auto flex gap-1 rounded-full border border-border p-1">
            <button
              type="button"
              onClick={() => setLayout("list")}
              aria-pressed={layout === "list"}
              aria-label="List view"
              title="List view"
              className="flex h-7 w-7 items-center justify-center rounded-full transition-colors"
              style={layout === "list" ? { backgroundColor: franchise.accent.primary, color: "#fff" } : undefined}
            >
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="4" y1="6" x2="20" y2="6" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="18" x2="20" y2="18" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => setLayout("grid")}
              aria-pressed={layout === "grid"}
              aria-label="Grid view"
              title="Grid view"
              className="flex h-7 w-7 items-center justify-center rounded-full transition-colors"
              style={layout === "grid" ? { backgroundColor: franchise.accent.primary, color: "#fff" } : undefined}
            >
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="4" y="4" width="7" height="7" rx="1" />
                <rect x="13" y="4" width="7" height="7" rx="1" />
                <rect x="4" y="13" width="7" height="7" rx="1" />
                <rect x="13" y="13" width="7" height="7" rx="1" />
              </svg>
            </button>
          </div>
        </div>

        {hydrated && <StatsBar allTitles={visibleTitles} watched={watched} accent={franchise.accent.primary} />}

        {hydrated && (
          <ProgressTracker
            accent={franchise.accent.primary}
            onResume={handleResume}
            onRandomize={handleRandomize}
            onReset={reset}
            showReset={watched.size > 0}
          />
        )}

        {spotlight && (
          <div
            className="animate-pop-in rounded-xl border px-4 py-3 text-sm font-semibold"
            style={{ borderColor: franchise.accent.primary, color: franchise.accent.primary }}
          >
            {spotlight}
          </div>
        )}
      </div>

      {visibleTitles.length === 0 && <p className="py-4 text-center text-text-dim">No titles match these filters in this mode.</p>}
      {sections.map(({ label, titles }) => (
        <section key={label} className={label ? "mb-8" : undefined}>
          {label && <h2 className="mb-3 font-display text-2xl">{label}</h2>}
          <ul className={layout === "grid" ? "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4" : "flex flex-col gap-3"}>
            {titles.map((title, i) => (
              <TitleCard
                key={title.id}
                title={title}
                index={i + 1}
                accent={franchise.accent}
                watched={watched.has(title.id)}
                onToggle={toggle}
                layout={layout}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
