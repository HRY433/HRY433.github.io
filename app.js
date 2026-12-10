(() => {
  "use strict";
  if (window.__HRY_BOOTED__) return;
  window.__HRY_BOOTED__ = true;

  const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCyTXXdIqs-F9jmf9kz5GtCMAohUoLLkW0",
  authDomain: "hry433-launcher.firebaseapp.com",
  projectId: "hry433-launcher",
  storageBucket: "hry433-launcher.firebasestorage.app",
  messagingSenderId: "352805718080",
  appId: "1:352805718080:web:cd2fcf3537379958b9f7a5",
  measurementId: "G-JC3C8NW1MF"
  };

  const BLADES = [
    { id: "market",   label: "marketplace", title: "Marketplace" },
    { id: "games",    label: "games",       title: "Games" },
    { id: "search",   label: "search",      title: "Search" },
    { id: "settings", label: "settings",    title: "Settings" },
  ];

  const ICONS = {
    gamepad: '<path d="M7 6h10a4 4 0 0 1 4 4v3.5a3.5 3.5 0 0 1-6 2.5l-1-1.2h-4L9 16a3.5 3.5 0 0 1-6-2.5V10a4 4 0 0 1 4-4z"/><path d="M7.5 10.5h4M9.5 8.5v4"/><circle cx="15.5" cy="10" r=".8"/><circle cx="17.5" cy="12" r=".8"/>',
    info:    '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.6" r=".7"/>',
    play:    '<path fill="currentColor" d="M8 5v14l11-7z"/>',
    star:    '<path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.6l6.1-.8z"/>',
    starfill:'<path fill="currentColor" d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.6l6.1-.8z"/>',
    user:    '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    clock:   '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    grid:    '<rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2"/>',
    globe:   '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  };

  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };

  const state = {
    blade: "games",
    games: [],
    sel: null,
    query: "",
    filter: "all",
    error: false,
    sound: store.get("sound", false),
    reduce: store.get("reduce", false),
    touchAll: store.get("touchAll", false),
    fav: store.get("fav", []),
    played: store.get("played", {}),
    downloaded: store.get("downloaded", []),
    saves: store.get("saves", {}),
    user: store.get("accountUser", "Player"),
    busyId: null,
    activeGame: null,
  };

  let db = null, auth = null, uid = null;
  if (FIREBASE_CONFIG && window.firebase) {
    const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(FIREBASE_CONFIG);
    auth = firebase.auth();
    db = firebase.firestore();
    auth.onAuthStateChanged(async (u) => {
      uid = u ? u.uid : null;
      if (u && u.email) {
        state.user = u.email.split("@")[0];
        store.set("accountUser", state.user);
        const snap = await db.collection("users").doc(uid).get();
        if (snap.exists) {
          const data = snap.data();
          if (data.saves) { state.saves = { ...state.saves, ...data.saves }; store.set("saves", state.saves); }
          if (Array.isArray(data.downloaded)) { state.downloaded = data.downloaded; store.set("downloaded", state.downloaded); }
        }
        refresh();
      }
    });
  }

  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === false || v == null) continue;
      el.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids) if (kid != null) el.append(kid);
    return el;
  }

  function icon(name, cls) {
    const t = document.createElement("template");
    t.innerHTML = `<svg class="i ${cls || ""}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.gamepad}</svg>`;
    return t.content.firstChild;
  }

  function isImageSrc(val) {
    return typeof val === "string" && val.trim().length > 0 && (
      val.includes("/") || val.startsWith(".") || val.startsWith("http") || val.startsWith("data:image/")
    );
  }

  function renderGameThumb(g) {
    const wrap = h("span", { class: "thumb" });
    if (isImageSrc(g.icon)) {
      const img = h("img", { src: g.icon, alt: "" });
      img.addEventListener("error", () => wrap.replaceChildren(icon("gamepad")));
      wrap.append(img);
    } else wrap.append(icon("gamepad"));
    return wrap;
  }

  function renderGameCover(g) {
    const wrap = h("div", { class: "cover" });
    const src = g.banner || g.cover;
    if (isImageSrc(src)) {
      const img = h("img", { src, alt: "" });
      img.addEventListener("error", () => wrap.replaceChildren(icon("gamepad")));
      wrap.append(img);
    } else wrap.append(icon("gamepad"));
    return wrap;
  }

  let ac = null;
  function tick(freq = 660, dur = 0.07) {
    if (!state.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine"; o.frequency.value = freq;
      g.gain.setValueToTime(0.06, ac.currentTime);
      g.gain.exponentialRampToValueToTime(0.0001, ac.currentTime + dur);
      o.connect(g); g.connect(ac.destination);
      o.start(); o.stop(ac.currentTime + dur);
    } catch (e) {}
  }

  const clockText = () => new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const isFav = (id) => state.fav.includes(id);
  const isDownloaded = (id) => state.downloaded.includes(id);

  function toggleFav(id) {
    state.fav = isFav(id) ? state.fav.filter((x) => x !== id) : [...state.fav, id];
    store.set("fav", state.fav);
    tick(isFav(id) ? 820 : 480, 0.07);
    refresh();
  }

  async function syncAccountData() {
    store.set("saves", state.saves);
    store.set("downloaded", state.downloaded);
    if (db && uid) {
      await db.collection("users").doc(uid).set({ saves: state.saves, downloaded: state.downloaded }, { merge: true });
    }
  }

  async function downloadGame(g) {
    if (!g || !g.url || state.busyId === g.id) return;
    state.busyId = g.id;
    refresh();
    try {
      const assets = [g.url, g.icon, g.banner].filter(Boolean);
      if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: "CACHE_GAME", urls: assets });
      }
      await Promise.all(assets.map((u) => fetch(u, { cache: "reload" }).catch(() => null)));
      if (!isDownloaded(g.id)) state.downloaded = [...state.downloaded, g.id];
      await syncAccountData();
      tick(840, 0.09);
    } finally {
      state.busyId = null;
      refresh();
    }
  }

  async function removeGame(g) {
    if (!g) return;
    state.downloaded = state.downloaded.filter((x) => x !== g.id);
    if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({ type: "EVICT_GAME", urls: [g.url, g.icon, g.banner].filter(Boolean) });
    }
    await syncAccountData();
    refresh();
  }

  // ---------- embedded player & touch overlay ----------
  const playerEl = document.getElementById("player");
  const pFrame = document.getElementById("pFrame");
  const pTitle = document.getElementById("pTitle");
  const touchPad = document.getElementById("touchPad");

  function openGame(g) {
    if (!g || !g.url) return;
    state.activeGame = g;
    state.played[g.id] = Date.now();
    store.set("played", state.played);
    tick(780, 0.09);
    pTitle.textContent = g.title;
    pFrame.src = g.url;
    touchPad.hidden = !state.touchAll;
    playerEl.hidden = false;
  }

  function closeGame() {
    playerEl.hidden = true;
    pFrame.src = "about:blank";
    state.activeGame = null;
    refresh();
  }

  function sendGameKey(key, type) {
    const codeMap = { ArrowUp: "ArrowUp", ArrowDown: "ArrowDown", ArrowLeft: "ArrowLeft", ArrowRight: "ArrowRight", Enter: "Enter", Escape: "Escape" };
    const evInit = { key, code: codeMap[key] || key, bubbles: true, cancelable: true };
    try {
      if (pFrame.contentWindow) pFrame.contentWindow.dispatchEvent(new KeyboardEvent(type, evInit));
    } catch (e) {}
    window.dispatchEvent(new KeyboardEvent(type, evInit));
  }

  document.getElementById("pBack").addEventListener("click", closeGame);
  document.getElementById("pTouchToggle").addEventListener("click", () => { touchPad.hidden = !touchPad.hidden; });
  document.getElementById("pFull").addEventListener("click", () => {
    if (playerEl.requestFullscreen) playerEl.requestFullscreen().catch(() => {});
  });
  touchPad.querySelectorAll("button[data-key]").forEach((btn) => {
    const key = btn.dataset.key;
    btn.addEventListener("pointerdown", (e) => { e.preventDefault(); sendGameKey(key, "keydown"); });
    ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => {
      btn.addEventListener(ev, () => sendGameKey(key, "keyup"));
    });
  });

  // Listen for optional save messages from games: window.parent.postMessage({ type: "HRY_SAVE", gameId, data }, "*")
  window.addEventListener("message", async (e) => {
    const msg = e.data;
    if (msg && msg.type === "HRY_SAVE" && msg.gameId) {
      state.saves[msg.gameId] = { updatedAt: Date.now(), payload: msg.data };
      await syncAccountData();
    }
  });

  // ---------- blades skeleton (no blade icons) ----------
  const root = document.getElementById("blades");
  const dash = document.getElementById("dash");
  root.replaceChildren();
  const els = {};

  BLADES.forEach((b) => {
    const blade = h("section", { class: "blade", "data-id": b.id });
    const tab = h("button", { class: "tab", type: "button", "aria-label": b.title },
      h("span", { class: "lbl" }, h("span", {}, b.label)));
    tab.addEventListener("click", () => go(b.id));
    const panel = h("div", { class: "panel" });
    blade.append(tab, panel);
    root.append(blade);
    els[b.id] = { blade, tab, panel };
  });

  function badge(letter) { return h("span", { class: `bb ${letter.toLowerCase()}`, "aria-hidden": "true" }, letter); }
  function hint(letter, text, onClick) {
    const b = h("button", { class: "hint", type: "button" }, badge(letter), text);
    b.addEventListener("click", onClick);
    return b;
  }

  function poolForBlade(id) {
    if (id === "market") return state.games;
    const lib = state.games.filter((g) => isDownloaded(g.id));
    if (state.filter === "fav") return lib.filter((g) => isFav(g.id));
    if (state.filter === "recent") return lib.filter((g) => state.played[g.id]).sort((a, b) => state.played[b.id] - state.played[a.id]);
    return lib;
  }

  function visibleGames(id) {
    const base = id === "search" ? state.games : poolForBlade(id);
    const q = state.query.trim().toLowerCase();
    return q ? base.filter((g) => (g.title + " " + (g.tag || "")).toLowerCase().includes(q)) : base;
  }

  function currentGame(list) { return list.find((g) => g.id === state.sel) || list[0] || null; }

  function gamesView(list, emptyMsg, mode) {
    if (state.error) return h("p", { class: "err" }, icon("info"), "Couldn't load games.json.");
    if (!list.length) return h("p", { class: "empty" }, icon("info"), emptyMsg);

    const cur = currentGame(list);
    const listEl = h("div", { class: "list", role: "listbox", "aria-label": "Games" });
    list.forEach((g) => {
      const dl = isDownloaded(g.id);
      const row = h("button", { class: "row" + (g === cur ? " sel" : ""), type: "button", role: "option", "aria-selected": String(g === cur) },
        renderGameThumb(g),
        h("span", { class: "nm" }, g.title),
        isFav(g.id) ? icon("starfill", "fv") : null,
        h("span", { class: "tg" }, mode === "market" ? (dl ? "Downloaded" : "Free") : (g.tag || "")));
      row.addEventListener("click", () => { state.sel = g.id; tick(520, 0.05); refresh(); });
      listEl.append(row);
    });

    const dlCur = isDownloaded(cur.id);
    const busy = state.busyId === cur.id;
    const actions = h("div", { class: "actions" });

    if (mode === "market") {
      const dlBtn = h("button", { class: "btn", type: "button", disabled: busy },
        busy ? "Downloading..." : (dlCur ? "Downloaded (Re-sync)" : "Download to Device"));
      dlBtn.addEventListener("click", () => downloadGame(cur));
      actions.append(dlBtn);
      if (dlCur) {
        const rmBtn = h("button", { class: "btn sec", type: "button" }, "Remove");
        rmBtn.addEventListener("click", () => removeGame(cur));
        actions.append(rmBtn);
      }
    } else {
      if (!cur.url) {
        actions.append(h("span", { class: "btn off" }, icon("play"), "No game URL"));
      } else if (dlCur) {
        const play = h("button", { class: "btn", type: "button", id: "play" }, icon("play"), "Play");
        play.addEventListener("click", () => openGame(cur));
        actions.append(play);
      } else {
        const goMarket = h("button", { class: "btn", type: "button" }, "Get in Marketplace");
        goMarket.addEventListener("click", () => { state.sel = cur.id; go("market"); });
        actions.append(goMarket);
      }
    }

    const fav = h("button", { class: "btn sq", type: "button", "aria-pressed": String(isFav(cur.id)), "aria-label": "Favorite" },
      icon(isFav(cur.id) ? "starfill" : "star"));
    fav.addEventListener("click", () => toggleFav(cur.id));
    actions.append(fav);

    const saveInfo = state.saves[cur.id]
      ? h("p", { class: "note" }, icon("clock"), "Account save synced: " + new Date(state.saves[cur.id].updatedAt).toLocaleString())
      : null;

    const detail = h("aside", { class: "detail" },
      renderGameCover(cur),
      h("h2", {}, cur.title),
      cur.by ? h("p", { class: "by" }, cur.by) : null,
      h("div", { class: "chips" },
        cur.tag ? h("span", { class: "chip" }, cur.tag) : null,
        h("span", { class: "chip" }, icon("globe"), dlCur ? "Cached on device" : "Not downloaded")),
      cur.description ? h("p", { class: "desc" }, cur.description) : null,
      actions,
      saveInfo);

    return h("div", { class: "games" }, listEl, detail);
  }

  function head(b) {
    return h("div", { class: "head" }, h("span", { class: "hi" }, b.title), h("span", { class: "clock" }, clockText()));
  }

  function foot(id) {
    const left = h("div", { class: "grp" });
    const right = h("div", { class: "grp" });
    if (id === "games") left.append(hint("Y", "Marketplace", () => go("market")));
    if (id !== "games") right.append(hint("B", "Back", () => go("games")));
    right.append(hint("A", "Select", () => {
      const btn = document.getElementById("play");
      if (btn) btn.click();
    }));
    return h("div", { class: "foot" }, left, right);
  }

  function toggle(label, sub, key) {
    const sw = h("button", { class: "sw", type: "button", role: "switch", "aria-checked": String(state[key]), "aria-label": label });
    sw.addEventListener("click", () => {
      state[key] = !state[key];
      store.set(key, state[key]);
      sw.setAttribute("aria-checked", String(state[key]));
      applyPrefs();
      tick(700, 0.08);
    });
    return h("div", { class: "opt" }, h("div", { class: "tx" }, label, sub ? h("small", {}, sub) : null), sw);
  }

  async function signInOrCreate(username, code) {
    const cleanUser = String(username || "").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (!cleanUser || !code || code.length < 6) return "Enter a username (letters/numbers) and a 6+ char code.";
    state.user = cleanUser;
    store.set("accountUser", cleanUser);
    if (!auth) return "Saved locally on this device (add FIREBASE_CONFIG in app.js for cloud accounts & saves).";
    const email = `${cleanUser}@hry433.local`;
    try {
      await auth.signInWithEmailAndPassword(email, code);
      return `Signed in as ${cleanUser}.`;
    } catch (err) {
      if (err.code === "auth/user-not-found" || err.code === "auth/invalid-credential") {
        try {
          await auth.createUserWithEmailAndPassword(email, code);
          await db.collection("users").doc(auth.currentUser.uid).set({ username: cleanUser, saves: state.saves, downloaded: state.downloaded }, { merge: true });
          return `Created account for ${cleanUser}.`;
        } catch (e2) { return e2.message; }
      }
      return err.message;
    }
  }

  function build(id) {
    const b = BLADES.find((x) => x.id === id);
    let body;

    if (id === "market") {
      body = h("div", { class: "body" },
        gamesView(state.games, "No games listed in games.json.", "market"));
    } else if (id === "games") {
      const lib = poolForBlade("games");
      const profile = h("div", { class: "profile" },
        h("div", { class: "orb" }),
        h("div", { class: "pi" },
          h("input", {
            class: "name-input", type: "text", maxlength: "24", value: state.user,
            "aria-label": "Player name"
          }),
          h("span", {}, `${lib.length} downloaded in library · ${uid ? "Cloud synced" : "Local profile"}`)
        )
      );
      profile.querySelector(".name-input").addEventListener("change", (e) => {
        state.user = e.target.value.trim() || "Player";
        store.set("accountUser", state.user);
      });
      const filters = h("div", { class: "filters" },
        ...[["all", "All games"], ["recent", "Recently played"], ["fav", "Favorites"]].map(([k, t]) => {
          const p = h("button", { class: "pill" + (state.filter === k ? " on" : ""), type: "button" }, t);
          p.addEventListener("click", () => { state.filter = k; tick(560, 0.05); refresh(); });
          return p;
        }));
      body = h("div", { class: "body" },
        profile,
        filters,
        gamesView(lib, "Your library is empty. Open Marketplace and download a game first.", "library"));
    } else if (id === "search") {
      const input = h("input", { class: "search", type: "search", placeholder: "Search all games", value: state.query });
      const host = h("div", {}, gamesView(visibleGames("search"), "No games match that search.", "market"));
      input.addEventListener("input", () => {
        state.query = input.value;
        host.replaceChildren(gamesView(visibleGames("search"), "No games match that search.", "market"));
      });
      body = h("div", { class: "body" }, input, host);
    } else {
      const uIn = h("input", { type: "text", placeholder: "Username", value: uid ? state.user : "" });
      const cIn = h("input", { type: "password", placeholder: "Shared code (6+ chars)" });
      const status = h("p", { class: "note" }, uid ? `Signed in as ${state.user}` : "Sign in or create an account with username + code.");
      const goAcc = h("button", { class: "btn", type: "button" }, "Sign In / Create");
      goAcc.addEventListener("click", async () => {
        goAcc.disabled = true;
        status.textContent = await signInOrCreate(uIn.value, cIn.value);
        goAcc.disabled = false;
        refresh();
      });

      body = h("div", { class: "body" },
        h("div", { class: "sec-box" }, "Account & Cloud Saves"),
        h("div", { class: "acc-card" }, uIn, cIn, goAcc),
        status,
        h("div", { class: "sec-box" }, "Display & Controls"),
        toggle("Enable touch screen overlay for all games", "Show on-screen D-pad & buttons when playing embedded games", "touchAll"),
        toggle("Menu sounds", "Small clicks when you move around", "sound"),
        toggle("Reduce motion", "Turn off sliding and background movement", "reduce"));
    }

    els[id].panel.replaceChildren(head(b), body, foot(id));
  }

  function refresh() { build(state.blade); }

  function go(id) {
    if (!els[id]) return;
    const changed = id !== state.blade;
    state.blade = id;
    const idx = BLADES.findIndex((b) => b.id === id);
    BLADES.forEach((b, i) => {
      const { blade } = els[b.id];
      blade.classList.toggle("active", i === idx);
      blade.classList.toggle("left", i < idx);
      blade.classList.toggle("right", i > idx);
      blade.style.zIndex = i < idx ? String(20 - i) : i > idx ? String(10 + i) : "1";
    });
    dash.dataset.blade = id;
    build(id);
    if (changed) tick(440, 0.08);
  }

  function applyPrefs() { document.body.classList.toggle("reduce", !!state.reduce); }

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

  setInterval(() => { document.querySelectorAll(".clock").forEach((c) => (c.textContent = clockText())); }, 20000);

  applyPrefs();
  go("games");
  fetch("games.json?v=3", { cache: "no-cache" })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((d) => {
      state.games = Array.isArray(d.games) ? d.games : [];
      state.sel = state.games[0] ? state.games[0].id : null;
      refresh();
    })
    .catch(() => { state.error = true; refresh(); });
})();