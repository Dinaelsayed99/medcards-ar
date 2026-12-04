import { readdirSync, readFileSync, writeFileSync } from "node:fs";
const dir = new URL("../decks/", import.meta.url);
let bad = 0;
const index = [];
for (const f of readdirSync(dir).filter(f => f.endsWith(".json") && !f.startsWith("_") && f !== "index.json")) {
  const err = m => { console.error(`${f}: ${m}`); bad++; };
  let d;
  try { d = JSON.parse(readFileSync(new URL(f, dir), "utf8")); } catch (e) { err("invalid JSON"); continue; }
  if (d.id !== f.replace(/\.json$/, "")) err("id must match file name");
  for (const k of ["title", "lang", "source"]) if (typeof d[k] !== "string" || !d[k].trim()) err(`missing ${k}`);
  if (!Array.isArray(d.cards) || d.cards.length < 1) { err("needs cards"); continue; }
  d.cards.forEach((c, i) => {
    if (typeof c.front !== "string" || !c.front.trim()) err(`card ${i + 1}: empty front`);
    if (typeof c.back !== "string" || !c.back.trim()) err(`card ${i + 1}: empty back`);
  });
  index.push({ id: d.id, title: d.title, count: d.cards.length });
}
if (bad) { console.error(`${bad} problem(s)`); process.exit(1); }
writeFileSync(new URL("index.json", dir), JSON.stringify(index, null, 1) + "\n");
console.log(`OK: ${index.length} deck(s)`);
