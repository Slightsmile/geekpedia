import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import { compareChronology, compareRelease } from "../src/lib/title-order.ts";

const catalog = new Map();
const directory = new URL("../src/data/franchises/", import.meta.url);
for (const file of await readdir(directory)) {
  if (!file.endsWith(".ts") || file === "index.ts") continue;
  const [franchise] = Object.values(await import(new URL(file, directory)));
  const { slug, titles, collections } = franchise;
  catalog.set(slug, titles);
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

ordered("alien-predator", compareChronology, "alien-covenant", "alien-earth-s1", "alien");
assert.equal(title("alien-predator", "alien-earth-s1").collection, "alien");
ordered("call-of-duty", compareChronology, "black-ops-ii-2012", "black-ops-7-2025", "black-ops-4-2018", "black-ops-iii-2015");
ordered("call-of-duty", compareRelease, "black-ops-6-2024", "black-ops-7-2025", "modern-warfare-4-2026");
ordered("dceu", compareRelease, "justice-league-2017", "aquaman", "zack-snyders-justice-league", "blue-beetle");
ordered("dceu", compareChronology, "wonder-woman", "wonder-woman-1984", "man-of-steel");
ordered("star-wars", compareRelease, "clone-wars-film", "clone-wars-show", "rebels", "rogue-one", "solo", "rise-of-skywalker");
ordered("star-wars", compareChronology, "the-acolyte", "phantom-menace", "maul-shadow-lord", "skeleton-crew", "the-force-awakens");
assert.equal(title("star-wars", "mandalorian").seasons.length, 3);
assert.equal(title("star-wars", "andor").seasons.length, 2);
ordered("lotr", compareChronology, "rings-of-power-s1", "rings-of-power-s2", "rings-of-power-s3", "war-of-the-rohirrim", "hobbit-unexpected-journey");
ordered("resident-evil", compareChronology, "re-degeneration-2008", "re-infinite-darkness-2021", "re-vendetta-2017", "re-death-island-2023", "resident-evil-village-2021");
assert.equal(title("resident-evil", "re-zach-cregger-2026").nonCanon, true);
ordered("dc-animation", compareChronology, "merry-little-batman", "bat-fam", "batman-knightfall-part-1", "batman-knightfall-part-2");
title("dc-animation", "suicide-squad-isekai");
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
