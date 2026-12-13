// HRY publisher backend. Deploy from the firebase/ folder (see README).
// Callable functions run server-side, so the GitHub token never reaches the browser,
// and Steam / App Store lookups avoid browser CORS limits.
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret, defineString } = require("firebase-functions/params");

const GITHUB_TOKEN = defineSecret("GITHUB_TOKEN");          // fine-grained token: Contents read/write on the repo only
const GH_OWNER = defineString("GH_OWNER", { default: "hry433" });
const GH_REPO = defineString("GH_REPO", { default: "hry433.github.io" });
const GH_BRANCH = defineString("GH_BRANCH", { default: "main" });
const ADMIN_EMAILS = defineString("ADMIN_EMAILS", { default: "" }); // comma-separated, e.g. "you@gmail.com"
const REGION = { region: "us-central1", secrets: [GITHUB_TOKEN] };

const isAdmin = (auth) => {
  const list = ADMIN_EMAILS.value().split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  return !!auth && !!auth.token && auth.token.email_verified === true && list.includes(String(auth.token.email).toLowerCase());
};
const requireAdmin = (req) => { if (!isAdmin(req.auth)) throw new HttpsError("permission-denied", "Admins only."); };
const stripHtml = (s) => String(s || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

async function getJson(url) {
  const r = await fetch(url);
  if (!r.ok) throw new HttpsError("not-found", `Lookup failed (${r.status})`);
  return r.json();
}

// ---- 1. Metadata lookup (Steam and/or App Store) ----
exports.lookupMetadata = onCall({ region: "us-central1" }, async (req) => {
  requireAdmin(req);
  const { steamAppId, appStoreId } = req.data || {};
  const out = { title: "", description: "", by: "", tag: "", players: "", icon: "", banner: "", hero: "", steamAppId: "", appStoreId: "" };

  if (steamAppId) {
    const id = String(steamAppId).replace(/\D/g, "");
    const d = (await getJson(`https://store.steampowered.com/api/appdetails?appids=${id}`))[id];
    if (!d || !d.success) throw new HttpsError("not-found", "Steam has no data for that app ID.");
    const x = d.data;
    out.steamAppId = id;
    out.title = x.name || "";
    out.description = stripHtml(x.short_description);
    out.by = (x.developers || [])[0] || "";
    out.tag = (x.genres || [])[0] ? x.genres[0].description : "";
    const cats = (x.categories || []).map((c) => c.description);
    out.players = cats.includes("Multi-player") && !cats.includes("Single-player") ? "Multi-player" : "1 player";
    out.banner = x.header_image || "";
    out.hero = x.background_raw || x.background || "";
  }

  if (appStoreId) {
    const id = String(appStoreId).replace(/\D/g, "");
    const j = await getJson(`https://itunes.apple.com/lookup?id=${id}`);
    const item = (j.results || [])[0];
    if (!item) throw new HttpsError("not-found", "The App Store has no data for that app ID.");
    out.appStoreId = id;
    out.title = out.title || item.trackName || "";
    out.description = out.description || stripHtml(item.description);
    out.by = out.by || item.artistName || "";
    out.tag = out.tag || item.primaryGenreName || "";
    out.icon = item.artworkUrl512 || "";
  }
  return out;
});

// ---- 2. Publish: one atomic commit with the game files + updated games.json ----
const GH = "https://api.github.com";
async function gh(path, token, opts = {}) {
  const r = await fetch(GH + path, {
    ...opts,
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "Content-Type": "application/json", ...(opts.headers || {}) },
  });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new HttpsError("internal", `GitHub ${r.status}: ${body.message || "error"}`);
  return body;
}

exports.publishGame = onCall({ region: "us-central1", secrets: [GITHUB_TOKEN], timeoutSeconds: 120, memory: "512MiB" }, async (req) => {
  requireAdmin(req);
  const { game, files } = req.data || {};
  if (!game || !/^[a-z0-9][a-z0-9-]{1,39}$/.test(game.id || "")) throw new HttpsError("invalid-argument", "Game id must be lowercase letters, digits and dashes.");
  if (!Array.isArray(files) || !files.length) throw new HttpsError("invalid-argument", "No files.");
  const total = files.reduce((n, f) => n + (f.base64 || "").length, 0);
  if (total > 9 * 1024 * 1024) throw new HttpsError("invalid-argument", "Upload is over 9 MB. Use a smaller build or host the large files elsewhere.");

  const owner = GH_OWNER.value(), repo = GH_REPO.value(), branch = GH_BRANCH.value();
  const token = GITHUB_TOKEN.value();
  const base = `/repos/${owner}/${repo}`;

  // Current branch head -> commit -> tree
  const ref = await gh(`${base}/git/ref/heads/${branch}`, token);
  const headSha = ref.object.sha;
  const headCommit = await gh(`${base}/git/commits/${headSha}`, token);

  // Game files as blobs (paths are confined to games/<id>/)
  const entries = [];
  for (const f of files) {
    const rel = String(f.path || "").replace(/\\/g, "/").replace(/^\/+/, "");
    if (!rel || rel.split("/").some((p) => p === ".." || p === "")) throw new HttpsError("invalid-argument", `Bad path: ${f.path}`);
    const blob = await gh(`${base}/git/blobs`, token, { method: "POST", body: JSON.stringify({ content: f.base64, encoding: "base64" }) });
    entries.push({ path: `games/${game.id}/${rel}`, mode: "100644", type: "blob", sha: blob.sha });
  }

  // games.json: add or replace this game's entry
  const gjRes = await gh(`${base}/contents/games.json?ref=${branch}`, token);
  const gj = JSON.parse(Buffer.from(gjRes.content, "base64").toString("utf8"));
  const entry = {
    id: game.id, title: game.title || game.id, tag: game.tag || "", players: game.players || "1 player",
    by: game.by || "", description: game.description || "", icon: game.icon || "", banner: game.banner || "",
    hero: game.hero || "", url: `games/${game.id}/${game.entry || "index.html"}`,
    ...(game.steamAppId ? { steamAppId: String(game.steamAppId) } : {}), ...(game.appStoreId ? { appStoreId: String(game.appStoreId) } : {}),
  };
  gj.games = (gj.games || []).filter((g) => g.id !== game.id).concat(entry);
  const gjBlob = await gh(`${base}/git/blobs`, token, { method: "POST", body: JSON.stringify({ content: Buffer.from(JSON.stringify(gj, null, 2)).toString("base64"), encoding: "base64" }) });
  entries.push({ path: "games.json", mode: "100644", type: "blob", sha: gjBlob.sha });

  const tree = await gh(`${base}/git/trees`, token, { method: "POST", body: JSON.stringify({ base_tree: headCommit.tree.sha, tree: entries }) });
  const commit = await gh(`${base}/git/commits`, token, { method: "POST", body: JSON.stringify({ message: `Publish game: ${entry.title} (${game.id})`, tree: tree.sha, parents: [headSha] }) });
  await gh(`${base}/git/refs/heads/${branch}`, token, { method: "PATCH", body: JSON.stringify({ sha: commit.sha }) });
  return { ok: true, commit: commit.sha, url: `https://${owner}.github.io/${repo === owner + ".github.io" ? "" : repo + "/"}${entry.url}`, files: files.length };
});
