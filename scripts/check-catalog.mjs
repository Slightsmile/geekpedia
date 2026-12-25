import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import { compareChronology, compareRelease, inCollection, loreSections } from "../src/lib/title-order.ts";
import { posterUrls } from "../src/data/posters.ts";

const catalog = new Map();
const franchises = new Map();
const directory = new URL("../src/data/franchises/", import.meta.url);
for (const file of await readdir(directory)) {
  if (!file.endsWith(".ts") || file === "index.ts") continue;
  const [franchise] = Object.values(await import(new URL(file, directory)));
  const { slug, titles, collections, timelines } = franchise;
  catalog.set(slug, titles);
  franchises.set(slug, franchise);
  const sections = loreSections(franchise, titles);
  assert.deepEqual(sections.flatMap((section) => section.titles.map(({ id }) => id)).sort(), titles.map(({ id }) => id).sort(), `${slug}: Lore Master must include each title exactly once`);
  assert.equal(new Set(sections.map(({ label }) => label)).size, sections.length, `${slug}: duplicate section labels`);
  if (timelines) {
    assert.equal(new Set(timelines.map(({ slug }) => slug)).size, timelines.length, `${slug}: duplicate timeline slugs`);
    assert.equal(new Set(timelines.map(({ label }) => label)).size, timelines.length, `${slug}: duplicate timeline labels`);
    const assignedIds = new Set();
    for (const timeline of timelines) {
      for (const id of timeline.titleIds ?? []) {
        assert.ok(titles.some((title) => title.id === id), `${slug}: unknown title ${id} in ${timeline.slug}`);
        assert.ok(!assignedIds.has(id), `${slug}: ${id} is listed in multiple timelines`);
        assignedIds.add(id);
      }
      for (const collection of timeline.collections ?? []) {
        assert.ok(collections?.some(({ slug }) => slug === collection), `${slug}: unknown collection ${collection} in ${timeline.slug}`);
      }
    }
  }
  for (const title of titles) {
    assert.ok(!title.timeline || timelines?.some(({ slug }) => slug === title.timeline), `${title.id}: unknown timeline`);
    for (const collection of title.alsoInCollections ?? []) {
      assert.ok(collections?.some(({ slug }) => slug === collection), `${title.id}: unknown additional collection`);
    }
  }
  assert.equal(new Set(titles.map((title) => title.id)).size, titles.length, `${slug}: duplicate IDs`);
  assert.equal(new Set(titles.map(({ name, year, type }) => JSON.stringify([name, year, type]))).size, titles.length, `${slug}: duplicate titles`);
  assert.ok(titles.some((title) => title.tier === "essential"), `${slug}: empty essentials`);
  for (const title of titles) {
    assert.ok(Number.isInteger(title.year) && Number.isFinite(title.releaseOrder), `${slug}: invalid date/order for ${title.id}`);
    assert.ok(title.note?.trim(), `${slug}: missing description for ${title.id}`);
    assert.ok(!title.collection || !collections || collections.some(({ slug }) => slug === title.collection), `${title.id}: unknown collection`);
  }
}
assert.equal(catalog.size, 18);
for (const id of ["alien-earth-s1", "black-ops-7-2025", "cod-finest-hour", "maul-shadow-lord", "tales-of-the-underworld"]) {
  assert.match(posterUrls[id], /^https:\/\//, `${id}: missing remote artwork`);
}

function title(slug, id) {
  const result = catalog.get(slug)?.find((entry) => entry.id === id);
  assert.ok(result, `${slug}: missing ${id}`);
  return result;
}

function ordered(slug, compare, ...ids) {
  for (let i = 1; i < ids.length; i++) {
    assert.ok(compare(title(slug, ids[i - 1]), title(slug, ids[i])) < 0, `${slug}: ${ids[i - 1]} should precede ${ids[i]}`);
  }
}

function inSection(slug, label, ...ids) {
  const franchise = franchises.get(slug);
  const section = loreSections(franchise, franchise.titles).find((section) => section.label === label);
  assert.ok(section, `${slug}: missing Lore Master section ${label}`);
  let previous = -1;
  for (const id of ids) {
    const index = section.titles.findIndex((entry) => entry.id === id);
    assert.ok(index > previous, `${slug}: ${id} missing or out of sequence in ${label}`);
    previous = index;
  }
}

ordered("alien-predator", compareChronology, "alien-covenant", "alien-earth-s1", "alien");
assert.equal(title("alien-predator", "alien-earth-s1").collection, "alien");
ordered("call-of-duty", compareChronology, "black-ops-ii-2012", "black-ops-7-2025", "black-ops-4-2018", "black-ops-iii-2015");
ordered("call-of-duty", compareRelease, "black-ops-6-2024", "black-ops-7-2025", "modern-warfare-4-2026");
const sharedCampaigns = franchises.get("call-of-duty").titles.filter((entry) => inCollection(entry, "black-ops"));
const sharedOrder = loreSections(franchises.get("call-of-duty"), sharedCampaigns)[0].titles.map(({ id }) => id);
assert.ok(sharedOrder.includes("modern-warfare-4-2026"));
assert.ok(!sharedOrder.includes("cod4-modern-warfare"));
assert.ok(sharedOrder.indexOf("black-ops-6-2024") < sharedOrder.indexOf("modern-warfare-2019"));
ordered("dceu", compareRelease, "justice-league-2017", "aquaman", "zack-snyders-justice-league", "blue-beetle");
ordered("dceu", compareChronology, "wonder-woman", "wonder-woman-1984", "man-of-steel");
assert.equal(title("dceu", "justice-league-2017").chronoOrder, title("dceu", "zack-snyders-justice-league").chronoOrder);
inSection("arrowverse", "Arrowverse crossover viewing order", "arrow-s1", "the-flash-s1", "supergirl-s5", "the-flash-s6", "arrow-s8", "legends-of-tomorrow-s5");
inSection("arrowverse", "Smallville — Earth-167", "smallville-s1", "smallville-s10");
inSection("arrowverse", "Superman & Lois", "superman-lois-s1", "superman-lois-s4");
inSection("arrowverse", "Other DC films in separate continuities", "city-of-demons-arrowverse", "knights-and-dragons-arrowverse", "the-batman-part-ii");
inSection("conjuring", "The Conjuring timeline", "the-nun", "annabelle-creation", "the-nun-2", "annabelle", "the-conjuring-last-rites");
inSection("conjuring", "Loosely connected films", "the-curse-of-la-llorona");
inSection("conjuring", "Upcoming — exact placement unconfirmed", "the-conjuring-first-communion");
ordered("netflix-marvel", compareRelease, "daredevil-s2", "the-defenders", "daredevil-s3", "echo-netflix", "daredevil-born-again-nf", "daredevil-born-again-s2-nf", "punisher-one-last-kill-nf", "daredevil-born-again-s3");
ordered("star-wars", compareRelease, "clone-wars-film", "clone-wars-show", "rebels", "rogue-one", "solo", "rise-of-skywalker");
ordered("star-wars", compareChronology, "the-acolyte", "phantom-menace", "maul-shadow-lord", "skeleton-crew", "the-force-awakens");
assert.equal(title("star-wars", "mandalorian").seasons.length, 3);
assert.equal(title("star-wars", "andor").seasons.length, 2);
ordered("lotr", compareChronology, "rings-of-power-s1", "rings-of-power-s2", "rings-of-power-s3", "war-of-the-rohirrim", "hobbit-unexpected-journey");
ordered("resident-evil", compareChronology, "re-degeneration-2008", "re-infinite-darkness-2021", "re-vendetta-2017", "re-death-island-2023", "resident-evil-village-2021");
assert.equal(title("resident-evil", "re-zach-cregger-2026").nonCanon, true);
ordered("dc-animation", compareChronology, "merry-little-batman", "bat-fam", "batman-knightfall-part-1", "batman-knightfall-part-2");
title("dc-animation", "suicide-squad-isekai");
inSection("dc-animation", "Classic DCAU", "batman-the-animated-series", "batman-mask-of-the-phantasm", "justice-league-unlimited", "batman-beyond-return-of-the-joker");
inSection("dc-animation", "Merry Little Batman & Bat-Fam", "merry-little-batman", "bat-fam");
inSection("marvel-animation", "X-Men: The Animated Series & X-Men ’97", "x-men-1992-show", "x-men-97-s1", "x-men-97-s2");
inSection("star-wars", "Visions — alternate stories", "visions", "visions-the-ninth-jedi");
inSection("transformers", "Aligned continuity", "transformers-prime", "transformers-predacons-rising", "transformers-robots-in-disguise-2015");
inSection("resident-evil", "Alternate and multiplayer spin-offs", "re-gaiden", "re-operation-raccoon-city", "re-reverse");
assert.equal(title("resident-evil", "re-operation-raccoon-city").nonCanon, true);
inSection("yakuza", "Main timeline & Judgment", "yakuza-like-a-dragon-2020", "like-a-dragon-gaiden-2023", "lost-judgment-2021");
title("wizarding-world", "harry-potter-hbo-s1");
for (const id of ["legion-s1", "legion-s2", "legion-s3", "the-gifted-s1", "the-gifted-s2", "x-men-97-s1", "x-men-97-s2"]) {
  assert.equal(title("mcu", id).nonMcuCanon, true);
}
for (const id of ["eyes-of-wakanda", "marvel-zombies"]) {
  const entry = title("mcu", id);
  assert.equal(entry.year, 2025);
  assert.equal(entry.seasons[0].year, 2025);
}

console.log(`Catalog checks passed for ${catalog.size} franchises`);
