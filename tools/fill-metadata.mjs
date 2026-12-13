// Fills description, developer and genre (tag) in games.json from Steam or the App Store.
// Run on YOUR machine (Node 18+):   node tools/fill-metadata.mjs            (only fills empty fields)
//                                   node tools/fill-metadata.mjs --overwrite (replaces existing text)
// Each game can carry "steamAppId" (store.steampowered.com/app/ID) and/or "appStoreId" (apps.apple.com/app/id ID).
// Unverified in the sandbox: check the output of one game before running on the whole list.
import { readFile, writeFile } from "node:fs/promises";

const overwrite = process.argv.includes("--overwrite");
const data = JSON.parse(await readFile("games.json", "utf8"));
const games = data.games || [];
const fill = (g, key, val) => { if (val && (overwrite || !g[key])) g[key] = val; };
const stripHtml = (s) => (s || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

async function steam(g) {
  const r = await fetch(`https://store.steampowered.com/api/appdetails?appids=${g.steamAppId}`);
  const d = (await r.json())[g.steamAppId];
  if (!d || !d.success) return console.warn("Steam: no data for", g.title);
  const x = d.data;
  fill(g, "description", stripHtml(x.short_description));
  fill(g, "by", (x.developers || [])[0]);
  fill(g, "tag", (x.genres || [])[0] && x.genres[0].description);
  console.log("Steam:", g.title, "->", g.tag, "/", g.by);
}

async function appStore(g) {
  const r = await fetch(`https://itunes.apple.com/lookup?id=${g.appStoreId}`);
  const json = await r.json();
  const item = (json.results && json.results[0]) || null;
  if (!item) return console.warn("App Store: no data for", g.title);
  fill(g, "description", stripHtml(item.description));
  fill(g, "by", item.artistName);
  fill(g, "tag", item.primaryGenreName);
  fill(g, "icon", item.artworkUrl512);
  console.log("App Store:", g.title, "->", g.tag, "/", g.by);
}

for (const g of games) {
  try {
    if (g.steamAppId) await steam(g);
    if (g.appStoreId) await appStore(g);
  } catch (e) { console.warn(g.title, e.message); }
}

await writeFile("games.json", JSON.stringify(data, null, 2));
console.log("games.json updated");
