import type { Franchise } from "@/types/watch-order";

export const lotr: Franchise = {
  slug: "lotr",
  name: "Middle-Earth",
  shortName: "Middle-Earth",
  tagline: "Middle-earth, in release order or by story timeline.",
  accent: { primary: "#c9a227", secondary: "#0f1a12", text: "#0f1a12" },
  description:
    "Peter Jackson's six-film saga across Middle-earth, plus the Second Age of Amazon's Rings of Power and the upcoming Hunt for Gollum. The Hobbit trilogy is a prequel released a decade after the original trilogy — story order and release order genuinely differ here.",
  hasChronoOrder: true,
  defaultEasyOrder: "chrono",
  timelines: [
    { slug: "rings", label: "The Rings of Power — Second Age", titleIds: ["rings-of-power-s1", "rings-of-power-s2", "rings-of-power-s3"] },
    { slug: "main", label: "Peter Jackson film continuity" },
    { slug: "rankin-bass", label: "Rankin/Bass adaptations", titleIds: ["the-hobbit-animated-1977", "return-king-animated-1980"] },
    { slug: "bakshi", label: "Ralph Bakshi adaptation", titleIds: ["lotr-bakshi-1978"] },
  ],
  titles: [
    { id: "rings-of-power-s1", name: "The Lord of the Rings: The Rings of Power (Season 1)", year: 2022, type: "show", tier: "recommended", runtimeMinutes: 480, releaseOrder: 8, chronoOrder: -2, seasons: [{ label: "Season 1", year: 2022, episodes: 8 }], note: "Set thousands of years before the films, in the Second Age — forging of the Rings, rise of Sauron, and the founding of Numenor's downfall arc." },
    { id: "rings-of-power-s2", name: "The Lord of the Rings: The Rings of Power (Season 2)", year: 2024, type: "show", tier: "recommended", runtimeMinutes: 480, releaseOrder: 9, chronoOrder: -1, seasons: [{ label: "Season 2", year: 2024, episodes: 8 }], note: "Continues the Second Age story — Sauron's rise to power and the forging of the Rings of Power proper." },
    { id: "rings-of-power-s3", name: "The Lord of the Rings: The Rings of Power (Season 3)", year: 2026, type: "show", tier: "recommended", runtimeMinutes: 480, releaseOrder: 10, chronoOrder: -0.5, seasons: [{ label: "Season 3", year: 2026, episodes: 8 }], note: "The eight-episode season premiered in November 2026; Season 4 has been renewed without a release date." },
    { id: "the-hobbit-animated-1977", name: "The Hobbit (Animated)", year: 1977, type: "movie", tier: "optional", runtimeMinutes: 77, releaseOrder: 12, chronoOrder: 20, note: "Rankin/Bass animated adaptation of Tolkien's novel." },
    { id: "return-king-animated-1980", name: "The Return of the King (Animated)", year: 1980, type: "movie", tier: "optional", runtimeMinutes: 98, releaseOrder: 13, chronoOrder: 22, note: "Rankin/Bass animated adaptation completing its 1977 Hobbit story." },
    { id: "hobbit-unexpected-journey", name: "The Hobbit: An Unexpected Journey", year: 2012, type: "movie", tier: "essential", runtimeMinutes: 169, releaseOrder: 4, chronoOrder: 1, note: "Bilbo joins Thorin’s company on a quest to reclaim Erebor." },
    { id: "hobbit-desolation-of-smaug", name: "The Hobbit: The Desolation of Smaug", year: 2013, type: "movie", tier: "essential", runtimeMinutes: 161, releaseOrder: 5, chronoOrder: 2, note: "The company travels through Mirkwood and Lake-town to face the dragon Smaug." },
    { id: "hobbit-battle-of-five-armies", name: "The Hobbit: The Battle of the Five Armies", year: 2014, type: "movie", tier: "essential", runtimeMinutes: 144, releaseOrder: 6, chronoOrder: 3, note: "Dwarves, elves, and humans converge on Erebor after Smaug leaves the Lonely Mountain." },
    { id: "hunt-for-gollum", name: "The Lord of the Rings: The Hunt for Gollum", year: 2027, type: "movie", tier: "recommended", runtimeMinutes: 120, releaseOrder: 11, chronoOrder: 3.5, note: "Andy Serkis's directorial follow-up, slated for December 2027. Set after the Hobbit trilogy and before Fellowship — Aragorn's years-long hunt for Gollum at Gandalf's request." },
    { id: "fellowship-of-the-ring", name: "The Lord of the Rings: The Fellowship of the Ring", year: 2001, type: "movie", tier: "essential", runtimeMinutes: 178, releaseOrder: 1, chronoOrder: 4, note: "Frodo leaves the Shire with the One Ring and joins a fellowship sworn to destroy it." },
    { id: "two-towers", name: "The Lord of the Rings: The Two Towers", year: 2002, type: "movie", tier: "essential", runtimeMinutes: 179, releaseOrder: 2, chronoOrder: 5, note: "The Fellowship is scattered as Frodo and Sam press on toward Mordor and Rohan prepares for war." },
    { id: "return-of-the-king", name: "The Lord of the Rings: The Return of the King", year: 2003, type: "movie", tier: "essential", runtimeMinutes: 201, releaseOrder: 3, chronoOrder: 6, note: "The War of the Ring reaches Gondor while Frodo and Sam approach Mount Doom." },
    { id: "war-of-the-rohirrim", name: "The Lord of the Rings: The War of the Rohirrim", year: 2024, type: "movie", tier: "recommended", runtimeMinutes: 134, releaseOrder: 9.5, chronoOrder: 0, note: "Animated prequel set ~183 years before Fellowship — great side content, not required for the main saga." },
    { id: "lotr-bakshi-1978", name: "The Lord of the Rings (Animated)", year: 1978, type: "movie", tier: "optional", runtimeMinutes: 132, releaseOrder: 12.5, note: "Ralph Bakshi's adaptation covers The Fellowship of the Ring and part of The Two Towers.", chronoOrder: 21 },
  ],
};
