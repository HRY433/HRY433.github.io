// Adds Steam store trailers (the "movies" field of appdetails) to media.json.
// Run on YOUR machine (Node 18+):   node tools/steam-trailers.mjs
// Needs "steamAppId" on each game in games.json (the number in the store URL, e.g. store.steampowered.com/app/4000).
// Trailers belong to their publishers. Only use them where you have the right to; caching them for
// distribution is not allowed. Unverified in the sandbox: check the first response once.
import { readFile, writeFile } from "node:fs/promises";

const games = JSON.parse(await readFile("games.json", "utf8")).games || [];
const media = JSON.parse(await readFile("media.json", "utf8"));
const have = new Set(media.items.map((i) => i.id));
let added = 0;

for (const g of games) {
  if (!g.steamAppId) continue;
  try {
    const r = await fetch(`https://store.steampowered.com/api/appdetails?appids=${g.steamAppId}&filters=movies`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const data = (await r.json())[g.steamAppId];
    if (!data || !data.success) { console.warn("no store data:", g.title); continue; }
    for (const m of data.data.movies || []) {
      const id = `m-steam-${g.steamAppId}-${m.id}`;
      if (have.has(id)) continue;
      const src = (m.mp4 && (m.mp4.max || m.mp4["480"])) || (m.webm && (m.webm.max || m.webm["480"]));
      if (!src) continue;
      media.items.push({
        id, category: "videos", title: `${g.title}: ${m.name}`, by: "Steam",
        description: "Trailer from the Steam store.", src, thumb: m.thumbnail || "", size: "", local: false,
        // Steam's video host may not send CORS headers, in which case the cache step fails and the item only streams.
        cache: { name: `media-${id}-v1`, urls: [src] },
      });
      have.add(id); added++;
    }
  } catch (e) { console.warn(g.title, e.message); }
}

await writeFile("media.json", JSON.stringify(media, null, 2));
console.log(`added ${added} trailer(s) to media.json`);
