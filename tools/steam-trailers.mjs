// Adds Steam store trailers for each game in games.json to media.json.
// Run on YOUR machine (Node 18+):   node tools/steam-trailers.mjs
// Matches each game by its exact title on Steam. Games with no exact match are skipped and listed.
// Trailers are the publishers' copyright. The app streams them from Steam's servers; do not re-host or redistribute them.
// Unverified in the sandbox: check the first run's output.
import { readFile, writeFile } from "node:fs/promises";

const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const games = JSON.parse(await readFile("games.json", "utf8")).games || [];
const media = JSON.parse(await readFile("media.json", "utf8"));
const have = new Set(media.items.map((i) => i.id));
let added = 0;
const skipped = [];

for (const g of games) {
  try {
    const search = await (await fetch(`https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(g.title)}&l=english&cc=US`)).json();
    const hit = (search.items || []).find((i) => norm(i.name) === norm(g.title));
    if (!hit) { skipped.push(g.title); continue; }
    const details = (await (await fetch(`https://store.steampowered.com/api/appdetails?appids=${hit.id}&filters=movies`)).json())[hit.id];
    const movies = (details && details.success && details.data.movies) || [];
    if (!movies.length) { skipped.push(g.title + " (no trailers on Steam)"); continue; }
    for (const m of movies) {
      const id = `m-steam-${hit.id}-${m.id}`;
      if (have.has(id)) continue;
      const src = (m.mp4 && (m.mp4.max || m.mp4["480"])) || (m.webm && (m.webm.max || m.webm["480"]));
      if (!src) continue;
      media.items.push({
        id, category: "videos", title: `${g.title}: ${m.name}`, by: "Steam",
        description: "Trailer from the Steam store.", src, thumb: m.thumbnail || "", size: "", local: false,
        cache: { name: `media-${id}-v1`, urls: [src] },
      });
      have.add(id); added++;
    }
  } catch (e) { skipped.push(`${g.title} (${e.message})`); }
}

await writeFile("media.json", JSON.stringify(media, null, 2));
console.log(`added ${added} trailer(s)`);
if (skipped.length) console.log("skipped:\n - " + skipped.join("\n - "));
