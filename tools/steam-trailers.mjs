// Adds Steam store trailers for each game in games.json to media.json.
// Run on YOUR machine (Node 18+):   node tools/steam-trailers.mjs
// Matches each game by its exact title on Steam. Every game prints exactly one line: added, or a
// reason it was skipped.
//
// v2: fetches full appdetails (no "filters=movies" — that parameter returned a thinner "movies"
// object for some apps, silently losing the video URLs for games that DID have trailers).
// Also searches every string value inside each movie entry for a playable .mp4/.webm URL, instead of
// only checking mp4.max / mp4['480'] / webm.max / webm['480'], in case Steam uses different keys for
// some apps. If a game still produces no usable URL, run with DEBUG=1 to see the raw movie object.
//
// Trailers are the publishers' copyright. The app streams them from Steam's servers; do not re-host or redistribute them.
import { readFile, writeFile } from "node:fs/promises";

const DEBUG = process.env.DEBUG === "1";
const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const games = JSON.parse(await readFile("games.json", "utf8")).games || [];
const media = JSON.parse(await readFile("media.json", "utf8"));
const have = new Set(media.items.map((i) => i.id));
let added = 0;
const report = [];

// Walk the whole movie object and return any string that looks like a playable video URL.
function findVideoUrls(obj, out = []) {
  if (!obj || typeof obj !== "object") return out;
  for (const v of Object.values(obj)) {
    if (typeof v === "string" && /^https?:\/\/.*\.(mp4|webm)(\?|$)/i.test(v)) out.push(v);
    else if (v && typeof v === "object") findVideoUrls(v, out);
  }
  return out;
}

for (const g of games) {
  try {
    const search = await (await fetch(`https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(g.title)}&l=english&cc=US`)).json();
    const hit = (search.items || []).find((i) => norm(i.name) === norm(g.title));
    if (!hit) { report.push(`${g.title}: skipped (no exact title match on Steam)`); continue; }

    const details = (await (await fetch(`https://store.steampowered.com/api/appdetails?appids=${hit.id}&cc=us&l=english`)).json())[hit.id];
    const movies = (details && details.success && details.data && details.data.movies) || [];
    if (!movies.length) { report.push(`${g.title}: skipped (matched Steam app ${hit.id}, but it lists no trailers)`); continue; }
    if (DEBUG) console.log(`\n--- raw movies for ${g.title} (app ${hit.id}) ---\n${JSON.stringify(movies, null, 2)}\n`);

    let gotOne = false, dup = 0, noUrl = 0;
    for (const m of movies) {
      const id = `m-steam-${hit.id}-${m.id}`;
      if (have.has(id)) { dup++; continue; }
      const urls = findVideoUrls(m);
      // Prefer the highest-looking resolution (max/1080/720) over a low one if several are found.
      const src = urls.find((u) => /max|1080|720/i.test(u)) || urls[0];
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
    else report.push(`${g.title}: skipped (matched Steam app ${hit.id}, ${movies.length} trailer(s) listed, but no video URL found in them — run with DEBUG=1 to see the raw data)`);
  } catch (e) {
    report.push(`${g.title}: skipped (error: ${e.message})`);
  }
}

await writeFile("media.json", JSON.stringify(media, null, 2));
console.log(`added ${added} trailer(s) across ${games.length} game(s)`);
console.log(report.map((l) => " - " + l).join("\n"));
