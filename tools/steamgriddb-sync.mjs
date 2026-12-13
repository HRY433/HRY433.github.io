// Adds SteamGridDB artwork (grids, heroes, logos) for each game in games.json to media.json.
// Run on YOUR machine (Node 18+):   STEAMGRIDDB_KEY=your_key node tools/steamgriddb-sync.mjs
// Get a free key at steamgriddb.com (profile > preferences > API).
// Artwork only: SteamGridDB does not host trailers or soundtracks. Add those by hand (see media.json "_help").
// Unverified in the sandbox: the endpoint paths below follow the public v2 API; check the response once.
import { readFile, writeFile } from "node:fs/promises";

const KEY = process.env.STEAMGRIDDB_KEY;
if (!KEY) { console.error("Set STEAMGRIDDB_KEY first."); process.exit(1); }
const API = "https://www.steamgriddb.com/api/v2";
const headers = { Authorization: `Bearer ${KEY}` };
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

async function get(path) {
  const r = await fetch(API + path, { headers });
  if (!r.ok) throw new Error(`${path} -> ${r.status}`);
  return (await r.json()).data;
}

const games = JSON.parse(await readFile("games.json", "utf8")).games || [];
const media = JSON.parse(await readFile("media.json", "utf8"));
const have = new Set(media.items.map((i) => i.id));
let added = 0;

for (const g of games) {
  try {
    const hit = (await get(`/search/autocomplete/${encodeURIComponent(g.title)}`))[0];
    if (!hit) { console.warn("no match:", g.title); continue; }
    const grids = await get(`/grids/game/${hit.id}?dimensions=600x900&types=static`);
    const heroes = await get(`/heroes/game/${hit.id}?types=static`);
    const pick = [
      ...grids.slice(0, 1).map((x) => ({ cat: "pictures", label: "Cover", url: x.url, thumb: x.thumb })),
      ...heroes.slice(0, 1).map((x) => ({ cat: "backgrounds", label: "Background", url: x.url, thumb: x.thumb })),
    ];
    for (const p of pick) {
      const id = `m-sgdb-${slug(g.title)}-${slug(p.label)}`;
      if (have.has(id)) continue;
      media.items.push({
        id, category: p.cat, title: `${g.title} ${p.label}`, by: "SteamGridDB",
        description: "Artwork from SteamGridDB.", src: p.url, thumb: p.thumb || "", size: "", local: false,
        // Caching needs the image host to send CORS headers; otherwise the item streams only.
        cache: { name: `media-${id}-v1`, urls: [p.url] },
      });
      have.add(id); added++;
    }
  } catch (e) { console.warn(g.title, e.message); }
}

await writeFile("media.json", JSON.stringify(media, null, 2));
console.log(`added ${added} artwork item(s) to media.json`);
