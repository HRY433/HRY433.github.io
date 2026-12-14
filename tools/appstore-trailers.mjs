// Adds App Store preview videos to media.json for games with an "appStoreId" in games.json.
// Runs on GitHub Actions (see .github/workflows/trailers.yml). The public lookup only returns a video
// if Apple includes a previewUrl for that app; if it doesn't, the game is listed as skipped.
// Previews are Apple's copyright: the app streams them, it does not re-host them.
import { readFile, writeFile } from "node:fs/promises";

const games = JSON.parse(await readFile("games.json", "utf8")).games || [];
const media = JSON.parse(await readFile("media.json", "utf8"));
const have = new Set(media.items.map((i) => i.id));
let added = 0;
const skipped = [];

for (const g of games) {
  if (!g.appStoreId) continue;
  try {
    const j = await (await fetch(`https://itunes.apple.com/lookup?id=${encodeURIComponent(g.appStoreId)}`)).json();
    const item = (j.results || [])[0];
    if (!item) { skipped.push(`${g.title} (no App Store entry for ${g.appStoreId})`); continue; }
    const src = item.previewUrl;
    if (!src) { skipped.push(`${g.title} (App Store returned no preview video)`); continue; }
    const id = `m-appstore-${g.appStoreId}`;
    if (have.has(id)) continue;
    media.items.push({
      id, category: "videos", title: `${g.title}: App Store preview`, by: "App Store",
      description: "Preview video from the App Store.", src, thumb: item.artworkUrl512 || "", size: "", local: false,
      cache: { name: `media-${id}-v1`, urls: [src] },
    });
    have.add(id); added++;
  } catch (e) { skipped.push(`${g.title} (${e.message})`); }
}

await writeFile("media.json", JSON.stringify(media, null, 2));
console.log(`added ${added} App Store preview(s)`);
if (skipped.length) console.log("skipped:\n - " + skipped.join("\n - "));
