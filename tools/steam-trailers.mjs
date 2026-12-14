// Adds Steam store trailers for each game in games.json to media.json.
// Run on YOUR machine (Node 18+):   node tools/steam-trailers.mjs
// Matches each game by its exact title on Steam. Every game prints exactly one line: added, or a
// reason it was skipped. (Earlier version: a game that matched but had no usable video URL printed
// nothing at all — fixed here.)
// Trailers are the publishers' copyright. The app streams them from Steam's servers; do not re-host or redistribute them.
// Unverified in the sandbox: check the first run's output.
import { readFile, writeFile } from "node:fs/promises";

const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const games = JSON.parse(await readFile("games.json", "utf8")).games || [];
const media = JSON.parse(await readFile("media.json", "utf8"));
const have = new Set(media.items.map((i) => i.id));
let added = 0;
const report = [];

for (const g of games) {
  try {
    const search = await (await fetch(`https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(g.title)}&l=english&cc=US`)).json();
    const hit = (search.items || []).find((i) => norm(i.name) === norm(g.title));
    if (!hit) { report.push(`${g.title}: skipped (no exact title match on Steam)`); continue; }

    const details = (await (await fetch(`https://store.steampowered.com/api/appdetails?appids=${hit.id}&filters=movies`)).json())[hit.id];
    const movies = (details && details.success && details.data.movies) || [];
    if (!movies.length) { report.push(`${g.title}: skipped (matched Steam app ${hit.id}, but it lists no trailers)`); continue; }

    let gotOne = false, dup = 0, noUrl = 0;
    for (const m of movies) {
      const id = `m-steam-${hit.id}-${m.id}`;
      if (have.has(id)) { dup++; continue; }
      const src = (m.mp4 && (m.mp4.max || m.mp4["480"])) || (m.webm && (m.webm.max || m.webm["480"]));
      if (!src) { noUrl++; continue; }
      media.items.push({
        id, category: "videos", title: `${g.title}: ${m.name}`, by: "Steam",
        description: "Trailer from the Steam store.", src, thumb: m.thumbnail || "", size: "", local: false,
        cache: { name: `media-${id}-v1`, urls: [src] },
      });
      have.add(id); added++; gotOne = true;
    }
    if (gotOne) report.push(`${g.title}: added (Steam app ${hit.id}, ${movies.length} trailer(s) on Steam)`);
    else if (dup && !noUrl) report.push(`${g.title}: already added previously (Steam app ${hit.id})`);
    else report.push(`${g.title}: skipped (matched Steam app ${hit.id}, ${movies.length} trailer(s) listed, but none had a usable mp4/webm URL)`);
  } catch (e) {
    report.push(`${g.title}: skipped (error: ${e.message})`);
  }
}

await writeFile("media.json", JSON.stringify(media, null, 2));
console.log(`added ${added} trailer(s) across ${games.length} game(s)`);
console.log(report.map((l) => " - " + l).join("\n"));
