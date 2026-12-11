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

  // Keep synced avatars well under Firestore's 1 MiB-per-document limit.
  const AVATAR_MAX_DIM = 160;
  const AVATAR_JPEG_QUALITY = 0.82;

  // Brand/logo shown top-right of the Games home screen. Leave "" to show the placeholder, or set e.g. "logo.png".
  const BRAND_LOGO = "";

  // Set this to an image path (e.g. "backgrounds/city.jpg") to use it as the Games-screen background.
  // Leave "" to use the colour preset / uploaded image from Settings.
  const BG_IMAGE = "";

  // Games-screen background presets (c1 = bright, c2 = deep). Add your own here.
  const BG_PRESETS = [
    { id: "green",  label: "Classic Green",  c1: "#57b047", c2: "#3f8a3d" },
    { id: "orange", label: "Orange",         c1: "#e98a4c", c2: "#c4622a" },
    { id: "blue",   label: "Blue",           c1: "#4797e0", c2: "#2f72bf" },
    { id: "purple", label: "Purple",         c1: "#a07fe6", c2: "#7c58c6" },
    { id: "gold",   label: "Gold",           c1: "#f5b81c", c2: "#cf8f08" },
    { id: "silver", label: "Silver",         c1: "#b4bcc5", c2: "#848e99" },
  ];

  // Preset images inside avatars/ folder (add your own files in avatars/ and list them here)
  const AVATAR_PRESETS = [
    { label: "Default Orb", src: "" },
    { label: "Avatar 1 (avatars/avatar1.png)", src: "avatars/avatar1.png" },
    { label: "Avatar 2 (avatars/avatar2.png)", src: "avatars/avatar2.png" }
  ];

  const KEY_LABELS = {
    Tab: "TAB",
    KeyW: "W",
    KeyA: "A",
    KeyS: "S",
    KeyD: "D",
    ArrowUp: "UP",
    ArrowDown: "DOWN",
    ArrowLeft: "LEFT",
    ArrowRight: "RIGHT",
    Enter: "ENTER",
    Escape: "ESC"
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
    clock:   '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    stick:   '<circle cx="12" cy="5.5" r="2.6"/><path d="M12 8.2V14M5.5 19.5h13L17 14H7z"/>',
    trophy:  '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4.5v1.5A3 3 0 0 0 8 10.5M16 6h3.5v1.5A3 3 0 0 1 16 10.5M12 13v4M8.5 20h7M10 17h4"/>',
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
    avatar: store.get("avatar", ""),
    bg: store.get("bg", "green"),
    bgImg: store.get("bgImg", ""),
    unlocked: store.get("unlocked", {}),   // { achievementId: unlockTimestamp }
    ach: [],                               // from achievements.json
    achGame: "all",
    achSel: null,
    view: "home",      // Games blade: "home" | "library"
    menuSel: 0,
    busyId: null,
    activeGame: null,
  };

  let db = null, auth = null, uid = null;
  if (FIREBASE_CONFIG && FIREBASE_CONFIG.apiKey && window.firebase) {
    firebase.apps.length ? firebase.app() : firebase.initializeApp(FIREBASE_CONFIG);
    auth = firebase.auth();
    db = firebase.firestore();
    auth.onAuthStateChanged(async (u) => {
      uid = u ? u.uid : null;
      if (u && u.email) {
        state.user = u.email.split("@")[0];
        store.set("accountUser", state.user);
        try {
          const snap = await db.collection("users").doc(uid).get();
          if (snap.exists) {
            const data = snap.data();
            if (data.saves) { state.saves = { ...state.saves, ...data.saves }; store.set("saves", state.saves); }
            if (Array.isArray(data.downloaded)) { state.downloaded = data.downloaded; store.set("downloaded", state.downloaded); }
            if (data.unlocked && typeof data.unlocked === "object") { state.unlocked = { ...state.unlocked, ...data.unlocked }; store.set("unlocked", state.unlocked); }
            if (typeof data.avatar === "string") { state.avatar = data.avatar; store.set("avatar", state.avatar); }
          }
        } catch (_) {}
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

  // Shrinks an uploaded image to a small square JPEG data URL so a synced avatar
  // can never blow Firestore's 1 MiB-per-document limit (a plain phone photo easily would).
  function resizeImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(reader.error || new Error("Could not read file"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Could not decode image"));
        img.onload = () => {
          const side = Math.min(img.naturalWidth, img.naturalHeight) || 1;
          const sx = (img.naturalWidth - side) / 2, sy = (img.naturalHeight - side) / 2;
          const canvas = document.createElement("canvas");
          canvas.width = AVATAR_MAX_DIM; canvas.height = AVATAR_MAX_DIM;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, sx, sy, side, side, 0, 0, AVATAR_MAX_DIM, AVATAR_MAX_DIM);
          resolve(canvas.toDataURL("image/jpeg", AVATAR_JPEG_QUALITY));
        };
        img.src = String(reader.result || "");
      };
      reader.readAsDataURL(file);
    });
  }

  function renderAvatarOrb() {
    const orb = h("div", { class: "orb" });
    if (isImageSrc(state.avatar)) {
      const img = h("img", { src: state.avatar, alt: "Avatar" });
      img.addEventListener("error", () => img.remove());
      orb.append(img);
    }
    return orb;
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
      g.gain.setValueAtTime(0.06, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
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
    store.set("avatar", state.avatar);
    store.set("unlocked", state.unlocked);
    if (db && uid) {
      try {
        await db.collection("users").doc(uid).set({
          saves: state.saves,
          downloaded: state.downloaded,
          avatar: state.avatar,
          unlocked: state.unlocked
        }, { merge: true });
      } catch (_) {}
    }
  }

  // Caches game assets AND split archive parts (.part1..20) if present
  async function downloadGame(g) {
    if (!g || !g.url || state.busyId === g.id) return;
    state.busyId = g.id;
    refresh();
    try {
      const baseDir = g.url.includes("/") ? g.url.slice(0, g.url.lastIndexOf("/") + 1) : "";
      const urls = [g.url, g.icon, g.banner].filter(Boolean);
      for (let i = 1; i <= 20; i++) {
        urls.push(`${baseDir}src/resources.zip.part${i}`);
      }
      if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: "CACHE_GAME", urls });
      }
      await Promise.all([
        fetch(g.url, { cache: "reload" }).catch(() => null),
        g.icon ? fetch(g.icon, { cache: "reload" }).catch(() => null) : null,
        g.banner ? fetch(g.banner, { cache: "reload" }).catch(() => null) : null
      ]);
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
    await syncAccountData();
    refresh();
  }

  // ---------- embedded player & per-game touch overlay ----------
  const playerEl = document.getElementById("player");
  const pFrame = document.getElementById("pFrame");
  const pTitle = document.getElementById("pTitle");
  const touchPad = document.getElementById("touchPad");

  function buildTouchButtonsForGame(g) {
    touchPad.replaceChildren();
    const keys = Array.isArray(g.touchKeys) ? g.touchKeys : [];
    if (!state.touchAll || !keys.length) {
      touchPad.hidden = true;
      return;
    }
    keys.forEach((code) => {
      const label = KEY_LABELS[code] || code;
      const btn = h("button", { type: "button", "data-code": code }, label);
      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        sendKey(code, "keydown");
      });
      ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => {
        btn.addEventListener(ev, () => sendKey(code, "keyup"));
      });
      touchPad.append(btn);
    });
    touchPad.hidden = false;
  }

  function openGame(g) {
    if (!g || !g.url) return;
    state.activeGame = g;
    state.played[g.id] = Date.now();
    store.set("played", state.played);
    tick(780, 0.09);
    pTitle.textContent = g.title;
    pFrame.src = g.url;
    buildTouchButtonsForGame(g);
    playerEl.hidden = false;
  }

  pFrame.addEventListener("load", () => {
    try {
      // Hide duplicate in-game touch overlay if launcher's touch overlay is active
      if (state.touchAll && pFrame.contentDocument) {
        const dup = pFrame.contentDocument.getElementById("fnaf-touch-overlay");
        if (dup) dup.style.display = "none";
      }
    } catch (_) {}
  });

  function closeGame() {
    playerEl.hidden = true;
    pFrame.src = "about:blank";
    touchPad.hidden = true;
    state.activeGame = null;
    refresh();
  }

  function sendKey(code, type) {
    const keyVal = code === "Tab" ? "Tab" : code.startsWith("Key") ? code.slice(3).toLowerCase() : code;
    const init = { key: keyVal, code, bubbles: true, cancelable: true };
    try {
      if (pFrame.contentWindow) pFrame.contentWindow.dispatchEvent(new KeyboardEvent(type, init));
    } catch (_) {}
    window.dispatchEvent(new KeyboardEvent(type, init));
  }

  document.getElementById("pBack").addEventListener("click", closeGame);
  document.getElementById("pTouchToggle").addEventListener("click", () => {
    if (!state.activeGame) return;
    if (touchPad.hidden) {
      const fallbackKeys = (state.activeGame.touchKeys && state.activeGame.touchKeys.length)
        ? state.activeGame.touchKeys
        : ["Tab"];
      buildTouchButtonsForGame({ ...state.activeGame, touchKeys: fallbackKeys });
      touchPad.hidden = false;
    } else {
      touchPad.hidden = true;
    }
  });
  document.getElementById("pFull").addEventListener("click", () => {
    if (playerEl.requestFullscreen) playerEl.requestFullscreen().catch(() => {});
  });

  window.addEventListener("message", async (e) => {
    const msg = e.data;
    if (msg && msg.type === "HRY_SAVE" && msg.gameId) {
      state.saves[msg.gameId] = { updatedAt: Date.now(), payload: msg.data };
      await syncAccountData();
    }
  });

  // ---------- blades ----------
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

  function badge(letter, off) { return h("span", { class: `bb ${letter.toLowerCase()}` + (off ? " off" : ""), "aria-hidden": "true" }, letter); }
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
        h("span", { class: "tg" }, mode === "market" ? (dl ? "INSTALLED" : "FREE") : (g.tag || "")));
      row.addEventListener("click", () => { state.sel = g.id; tick(520, 0.05); refresh(); });
      listEl.append(row);
    });

    const dlCur = isDownloaded(cur.id);
    const busy = state.busyId === cur.id;
    const actions = h("div", { class: "actions" });

    if (mode === "market") {
      const dlBtn = h("button", { class: "btn", type: "button", disabled: busy },
        busy ? "Caching..." : (dlCur ? "Installed (Re-cache)" : "Download to Library"));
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

    const detail = h("aside", { class: "detail" },
      renderGameCover(cur),
      h("h2", {}, cur.title),
      cur.by ? h("p", { class: "by" }, cur.by) : null,
      h("div", { class: "chips" },
        cur.tag ? h("span", { class: "chip" }, cur.tag) : null,
        h("span", { class: "chip" }, icon("globe"), dlCur ? "In Library" : "Not in Library"),
        (cur.touchKeys && cur.touchKeys.length) ? h("span", { class: "chip" }, "Keys: " + cur.touchKeys.map(k => KEY_LABELS[k] || k).join(", ")) : null),
      cur.description ? h("p", { class: "desc" }, cur.description) : null,
      actions);

    return h("div", { class: "games" }, listEl, detail);
  }

  function head(b) {
    return h("div", { class: "head" }, h("span", {}, b.title), h("span", { class: "clock" }, clockText()));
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
    if (!cleanUser || !code || code.length < 6) return "Enter a username and a 6+ char code.";
    state.user = cleanUser;
    store.set("accountUser", cleanUser);
    if (!auth) return "Saved locally on this device.";
    const email = `${cleanUser}@hry433.local`;
    try {
      await auth.signInWithEmailAndPassword(email, code);
      return `Signed in as ${cleanUser}.`;
    } catch (err) {
      if (err.code === "auth/user-not-found" || err.code === "auth/invalid-credential") {
        try {
          await auth.createUserWithEmailAndPassword(email, code);
          await db.collection("users").doc(auth.currentUser.uid).set({
            username: cleanUser, saves: state.saves, downloaded: state.downloaded, avatar: state.avatar
          }, { merge: true });
          return `Created account for ${cleanUser}.`;
        } catch (e2) { return e2.message; }
      }
      return err.message;
    }
  }

  // ---------- Games blade (Xbox 360 style home + library) ----------
  const libCount = () => state.games.filter((g) => isDownloaded(g.id)).length;
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

  const HOME_ITEMS = [
    { label: "Games Library", icon: "stick",   desc: () => `Browse and play the ${plural(libCount(), "game")} in your library.`, act: () => openLibrary("all") },
    { label: "Achievements",  icon: "trophy",  desc: () => "Track your gaming accomplishments.",                                  act: () => openAchievements() },
    { label: "Played Games",  icon: "gamepad", desc: () => "Pick up where you left off.",                                         act: () => openLibrary("recent") },
  ];

  // ----- achievements -----
  const achList = (gameId) => state.ach.filter((g) => gameId === "all" || g.id === gameId)
    .flatMap((g) => (g.achievements || []).map((a) => ({ ...a, gameId: g.id, gameTitle: g.title })));
  function achTotals(gameId) {
    let n = 0, u = 0, tot = 0, got = 0;
    achList(gameId).forEach((a) => { const gs = a.gamerscore | 0; n++; tot += gs; if (state.unlocked[a.id]) { u++; got += gs; } });
    return { n, u, tot, got };
  }
  function openAchievements() { state.view = "achievements"; state.achGame = "all"; state.achSel = null; tick(780, 0.08); refresh(); }
  function toast(a) {
    const t = h("div", { class: "toast", role: "status" }, badge("G"), h("div", {}, h("strong", {}, "Achievement unlocked"), h("span", {}, `${a.title} \u00b7 ${a.gamerscore | 0}G`)));
    document.body.append(t); tick(900, 0.12);
    setTimeout(() => t.classList.add("out"), 3600); setTimeout(() => t.remove(), 4200);
  }
  function unlockAchievement(id) {
    if (!id || state.unlocked[id]) return;
    const a = achList("all").find((x) => x.id === id);
    if (!a) return;
    state.unlocked[id] = Date.now();
    syncAccountData(); toast(a);
    if (state.blade === "games" && state.view === "achievements") refresh();
  }
  window.HRY = Object.assign(window.HRY || {}, { unlockAchievement });
  // Games (same-origin iframes) call: parent.postMessage({ type: "HRY_ACHIEVEMENT", id: "fnaf1-night1" }, "*")
  window.addEventListener("message", (e) => {
    if (e.origin !== location.origin) return;
    const m = e.data;
    if (m && m.type === "HRY_ACHIEVEMENT" && m.id) unlockAchievement(String(m.id));
  });

  function openLibrary(filter) {
    state.view = "library";
    state.filter = filter || "all";
    const list = poolForBlade("games");
    state.sel = list[0] ? list[0].id : state.sel;
    tick(780, 0.08);
    refresh();
  }
  function backHome() { state.view = "home"; tick(480, 0.07); refresh(); }

  function xorb(letter, label, onClick, side) {
    const on = !!label;
    const o = h("button", { class: "xo" + (on ? "" : " dis"), type: "button", disabled: !on },
      side === "r" ? [label || "", badge(letter, !on)] : [badge(letter, !on), label || ""]);
    // h() only appends single nodes; re-append in order
    o.replaceChildren(...(side === "r" ? [label ? document.createTextNode(label) : null, badge(letter, !on)] : [badge(letter, !on), label ? document.createTextNode(label) : null]).filter(Boolean));
    if (on && onClick) o.addEventListener("click", onClick);
    return o;
  }

  function gamesFoot() {
    const lib = state.view === "library", ach = state.view === "achievements";
    const list = lib ? poolForBlade("games") : [];
    const cur = lib ? currentGame(list) : null;
    const left = h("div", { class: "xf-col l" },
      xorb("Y", lib ? "Download Games" : "", () => go("market"), "l"),
      xorb("X", lib ? (cur ? (isFav(cur.id) ? "Unfavorite" : "Favorite") : "") : "Settings", lib ? () => cur && toggleFav(cur.id) : () => go("settings"), "l"));
    const right = h("div", { class: "xf-col r" },
      xorb("B", lib || ach ? "Back" : "", backHome, "r"),
      xorb("A", ach ? "" : lib ? (cur ? "Play" : "") : "Select", activateSelection, "r"));
    return h("div", { class: "foot xfoot" }, left, right);
  }

  function activateSelection() {
    if (state.blade !== "games") return;
    if (state.view === "home") { const it = HOME_ITEMS[state.menuSel]; if (it) it.act(); return; }
    const g = currentGame(poolForBlade("games"));
    if (g && g.url) openGame(g);
  }

  function brandBlock() {
    const wrap = h("div", { class: "brand", "aria-hidden": "true" });
    if (BRAND_LOGO) {
      wrap.append(h("img", { src: BRAND_LOGO, alt: "" }));
    } else {
      wrap.classList.add("ph");
      wrap.append(h("span", { class: "b-orb" }, "LOGO"), h("span", { class: "b-word" }, "PLACEHOLDER"));
    }
    return wrap;
  }

  function buildGamesHome() {
    const played = Object.keys(state.played).filter((id) => isDownloaded(id)).length;
    const nameIn = h("input", { class: "name-input", type: "text", maxlength: "24", value: state.user, "aria-label": "Player name" });
    nameIn.addEventListener("change", (e) => {
      state.user = e.target.value.trim() || "Player";
      store.set("accountUser", state.user);
    });
    const stars = h("span", { class: "stars", "aria-label": `${Math.min(5, played)} of 5` });
    for (let i = 0; i < 5; i++) stars.append(icon(i < Math.min(5, played) ? "starfill" : "star"));
    const card = h("div", { class: "pcard" },
      h("div", { class: "pbar" }, nameIn),
      h("div", { class: "pbody" },
        renderAvatarOrb(),
        h("div", { class: "pstats" },
          h("div", {}, h("span", {}, "Rep"), stars),
          h("div", {}, h("span", {}, h("b", { class: "gdot" }, "G"), "amerscore"), h("em", {}, String(achTotals("all").got))),
          h("div", {}, h("span", {}, "Zone"), h("em", {}, uid ? "Cloud" : "Local")))));

    state.menuSel = Math.max(0, Math.min(HOME_ITEMS.length - 1, state.menuSel));
    const menu = h("div", { class: "mlist", role: "listbox", "aria-label": "Games menu", style: `--sel:${state.menuSel}` });
    HOME_ITEMS.forEach((it, i) => {
      const r = h("button", { class: "mrow" + (i === state.menuSel ? " sel" : i === state.menuSel - 1 ? " above" : i === state.menuSel + 1 ? " below" : ""), type: "button", role: "option", "aria-selected": String(i === state.menuSel) },
        icon(it.icon), h("span", {}, it.label));
      r.addEventListener("click", () => {
        if (i === state.menuSel) it.act();
        else { state.menuSel = i; tick(520, 0.05); refresh(); }
      });
      menu.append(r);
    });

    const cur = HOME_ITEMS[state.menuSel];
    return h("div", { class: "body xhome" },
      h("div", { class: "xl" }, card, menu),
      h("div", { class: "xr" }, brandBlock(), h("p", { class: "mdesc" }, cur.desc())));
  }

  function buildGamesLibrary() {
    const tabs = h("div", { class: "xtabs", role: "tablist" },
      ...[["all", "All Games"], ["recent", "Recently Played"], ["fav", "Favorites"]].map(([k, t]) => {
        const b = h("button", { class: "xtab" + (state.filter === k ? " on" : ""), type: "button", role: "tab", "aria-selected": String(state.filter === k) }, t);
        b.addEventListener("click", () => { state.filter = k; const l = poolForBlade("games"); state.sel = l[0] ? l[0].id : state.sel; tick(560, 0.05); refresh(); });
        return b;
      }));
    const list = poolForBlade("games");
    if (state.error) return h("div", { class: "body xlib" }, tabs, h("p", { class: "err" }, icon("info"), "Couldn't load games.json."));
    if (!list.length) {
      const msg = state.filter === "all" ? "Your library is empty. Press Y to open the Marketplace and download a game."
        : state.filter === "fav" ? "No favorites yet. Select a game and press X to favorite it."
        : "You haven't played anything yet.";
      return h("div", { class: "body xlib" }, tabs, h("p", { class: "empty" }, icon("info"), msg));
    }
    const cur = currentGame(list);
    const idx = list.indexOf(cur);
    const rows = h("div", { class: "xlist", role: "listbox", "aria-label": "My Games" });
    list.forEach((g) => {
      const r = h("button", { class: "xrow" + (g === cur ? " sel" : ""), type: "button", role: "option", "aria-selected": String(g === cur), "data-id": g.id },
        renderGameThumb(g), h("span", { class: "nm" }, g.title), isFav(g.id) ? icon("starfill", "fv") : null);
      r.addEventListener("click", () => {
        if (g === cur) { if (g.url) openGame(g); }
        else { state.sel = g.id; tick(520, 0.05); refresh(); }
      });
      rows.append(r);
    });
    const play = h("button", { class: "xplay", type: "button", id: "play", disabled: !cur.url }, icon("play"), "Play");
    play.addEventListener("click", () => openGame(cur));
    const card = h("aside", { class: "xcard" },
      h("div", { class: "xc-h" }, cur.tag || "Game"),
      h("div", { class: "xc-top" }, renderGameThumb(cur),
        h("div", { class: "xc-t" }, h("strong", {}, cur.title), cur.by ? h("span", {}, cur.by) : null, cur.players ? h("span", {}, cur.players) : null)),
      h("div", { class: "xc-h" }, "Description"),
      h("div", { class: "xc-d" }, h("p", {}, cur.description || "No description."), play));
    return h("div", { class: "body xlib" }, tabs,
      h("div", { class: "xgrid" },
        h("div", { class: "xl2" }, rows, h("p", { class: "xcount" }, `${idx + 1} of ${list.length}`)),
        card));
  }

  function buildGamesAchievements() {
    const games = [{ id: "all", title: "All Games", icon: "" }, ...state.ach];
    const cur = games.find((g) => g.id === state.achGame) || games[0];
    const t = achTotals(cur.id);
    const list = achList(cur.id);
    const sel = list.find((a) => a.id === state.achSel) || null;

    const left = h("div", { class: "agames", role: "listbox", "aria-label": "Games" },
      ...games.map((g) => {
        const b = h("button", { class: "agame" + (g.id === cur.id ? " sel" : ""), type: "button", role: "option", "aria-selected": String(g.id === cur.id), title: g.title },
          g.id === "all" ? h("span", { class: "thumb big" }, icon("trophy")) : renderGameThumb({ icon: g.icon }));
        b.firstChild.classList.add("big");
        b.append(h("span", { class: "agt" }, g.title));
        b.addEventListener("click", () => { state.achGame = g.id; state.achSel = null; tick(520, 0.05); refresh(); });
        return b;
      }));

    const sum = h("div", { class: "asum" },
      h("div", {}, h("strong", {}, cur.title), h("span", {}, plural(t.n, "achievement"))),
      h("div", { class: "ascore" }, `${t.got} / ${t.tot}`, h("b", { class: "gdot" }, "G")));

    let grid;
    if (!list.length) {
      grid = h("p", { class: "empty" }, icon("info"), state.ach.length ? "No achievements for this game yet." : "No achievements yet. Add them to achievements.json.");
    } else {
      grid = h("div", { class: "agrid" }, ...list.map((a) => {
        const got = !!state.unlocked[a.id];
        const b = h("button", { class: "atile" + (got ? " got" : " lock") + (sel && sel.id === a.id ? " on" : ""), type: "button", "aria-label": a.title });
        const inner = h("span", { class: "ai" });
        if (isImageSrc(a.icon)) { const im = h("img", { src: a.icon, alt: "" }); im.addEventListener("error", () => inner.replaceChildren(icon("trophy"))); inner.append(im); }
        else inner.append(icon("trophy"));
        b.append(inner);
        b.addEventListener("click", () => { state.achSel = a.id; tick(520, 0.05); refresh(); });
        return b;
      }));
    }

    let detail = null;
    if (sel) {
      const got = state.unlocked[sel.id], hide = sel.secret && !got;
      detail = h("div", { class: "adetail" },
        h("strong", {}, hide ? "Secret achievement" : sel.title),
        h("span", {}, hide ? "Keep playing to find out how to unlock this." : (sel.description || "")),
        h("em", {}, `${sel.gamerscore | 0}G \u00b7 ${got ? "Unlocked " + new Date(got).toLocaleDateString() : "Locked"}`));
    }
    return h("div", { class: "body xach" }, left, h("div", { class: "aright" }, sum, grid, detail));
  }

  window.addEventListener("keydown", (e) => {
    if (state.activeGame || state.blade !== "games") return;
    const t = e.target;
    if (t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
    const k = e.key;
    if (state.view === "home") {
      if (k === "ArrowDown" || k === "ArrowUp") {
        const n = HOME_ITEMS.length;
        state.menuSel = (state.menuSel + (k === "ArrowDown" ? 1 : n - 1)) % n;
        tick(520, 0.05); refresh(); e.preventDefault();
      } else if (k === "Enter") { activateSelection(); e.preventDefault(); }
    } else if (state.view === "achievements") {
      const games = ["all", ...state.ach.map((g) => g.id)], j = Math.max(0, games.indexOf(state.achGame));
      if (k === "ArrowDown" || k === "ArrowUp") {
        state.achGame = games[(j + (k === "ArrowDown" ? 1 : games.length - 1)) % games.length]; state.achSel = null;
        tick(520, 0.05); refresh(); e.preventDefault();
      } else if (k === "Escape" || k === "Backspace") { backHome(); e.preventDefault(); }
    } else {
      const list = poolForBlade("games");
      const i = list.indexOf(currentGame(list));
      if (k === "ArrowDown" || k === "ArrowUp") {
        const n = list.length; if (!n) return;
        state.sel = list[(i + (k === "ArrowDown" ? 1 : n - 1)) % n].id;
        tick(520, 0.05); refresh(); e.preventDefault();
        const el = els.games.panel.querySelector(".xrow.sel"); if (el) el.scrollIntoView({ block: "nearest" });
      } else if (k === "ArrowLeft" || k === "ArrowRight") {
        const ks = ["all", "recent", "fav"], j = ks.indexOf(state.filter);
        state.filter = ks[(j + (k === "ArrowRight" ? 1 : 2)) % 3];
        const l = poolForBlade("games"); state.sel = l[0] ? l[0].id : state.sel;
        tick(560, 0.05); refresh(); e.preventDefault();
      } else if (k === "Enter") { activateSelection(); e.preventDefault(); }
      else if (k === "Escape" || k === "Backspace") { backHome(); e.preventDefault(); }
    }
  });

  const bgPreset = () => BG_PRESETS.find((p) => p.id === state.bg) || (state.bg === "image" ? BG_PRESETS[0] : BG_PRESETS[0]);
  function applyBg() {
    const p = bgPreset();
    dash.style.setProperty("--gc1", p.c1);
    dash.style.setProperty("--gc2", p.c2);
  }
  function applyBgToPanel(panel) {
    const src = BG_IMAGE ? BG_IMAGE : (state.bg === "image" && isImageSrc(state.bgImg) ? state.bgImg : "");
    panel.classList.toggle("has-img", !!src);
    if (src) panel.style.setProperty("--bgimg", `url("${src}")`); else panel.style.removeProperty("--bgimg");
  }
  // Large cover image (kept small enough for localStorage).
  function resizeBgFile(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onerror = () => reject(r.error);
      r.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("decode"));
        img.onload = () => {
          const k = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
          const c = document.createElement("canvas");
          c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL("image/jpeg", 0.72));
        };
        img.src = String(r.result || "");
      };
      r.readAsDataURL(file);
    });
  }

  function bgBox() {
    const sel = h("select", { "aria-label": "Background colour" },
      ...BG_PRESETS.map((p) => h("option", { value: p.id, selected: state.bg === p.id }, p.label)),
      h("option", { value: "image", selected: state.bg === "image" }, "Custom image"));
    sel.addEventListener("change", () => {
      state.bg = sel.value; store.set("bg", state.bg); applyBg();
      if (state.bg === "image" && !state.bgImg) note.textContent = "Choose an image below.";
      refresh(); tick(700, 0.08);
    });
    const note = h("span", { class: "note" });
    const up = h("input", { type: "file", accept: "image/*" });
    up.addEventListener("change", async () => {
      const f = up.files && up.files[0]; if (!f) return;
      note.textContent = "Resizing...";
      try { state.bgImg = await resizeBgFile(f); state.bg = "image"; store.set("bgImg", state.bgImg); store.set("bg", "image"); applyBg(); refresh(); }
      catch (_) { note.textContent = "Couldn't use that image."; }
    });
    const rm = h("button", { class: "btn sec", type: "button" }, "Remove image");
    rm.addEventListener("click", () => { state.bgImg = ""; if (state.bg === "image") state.bg = "green"; store.set("bgImg", ""); store.set("bg", state.bg); applyBg(); refresh(); });
    return h("div", { class: "avatar-box" }, sel, up, state.bgImg ? rm : null, note);
  }

  function build(id) {
    const b = BLADES.find((x) => x.id === id);
    let body;

    if (id === "market") {
      const banner = h("div", { class: "market-banner" },
        h("div", {},
          h("strong", {}, "HRY ARCADE MARKETPLACE"),
          h("small", {}, "Download games to add them to your Games library and cache files on this device.")
        ),
        h("span", { class: "chip" }, `${state.downloaded.length} / ${state.games.length} Installed`)
      );
      body = h("div", { class: "body" }, banner, gamesView(state.games, "No games listed in games.json.", "market"));
    } else if (id === "games") {
      body = state.view === "library" ? buildGamesLibrary() : state.view === "achievements" ? buildGamesAchievements() : buildGamesHome();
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

      const selectEl = h("select", { "aria-label": "Choose avatar from avatars folder" },
        ...AVATAR_PRESETS.map((p) => {
          const opt = h("option", { value: p.src, selected: state.avatar === p.src }, p.label);
          return opt;
        })
      );
      selectEl.addEventListener("change", async () => {
        state.avatar = selectEl.value;
        await syncAccountData();
        refresh();
      });

      const avatarStatus = h("span", { class: "note" });
      const uploadIn = h("input", { type: "file", accept: "image/*" });
      uploadIn.addEventListener("change", async () => {
        const file = uploadIn.files && uploadIn.files[0];
        if (!file) return;
        avatarStatus.textContent = "Resizing...";
        try {
          state.avatar = await resizeImageFile(file);
          await syncAccountData();
          avatarStatus.textContent = "";
          refresh();
        } catch (err) {
          avatarStatus.textContent = "Couldn't use that image.";
        }
      });

      body = h("div", { class: "body" },
        h("div", { class: "sec-box" }, "Avatar"),
        h("div", { class: "avatar-box" }, renderAvatarOrb(), selectEl, uploadIn, avatarStatus),
        h("div", { class: "sec-box" }, "Account & Cloud Saves"),
        h("div", { class: "acc-card" }, uIn, cIn, goAcc),
        status,
        h("div", { class: "sec-box" }, "Background (Games screen)"),
        bgBox(),
        h("div", { class: "sec-box" }, "Display & Touch Controls"),
        toggle("Enable touch screen overlay for all games", "Only shows keys configured per game (like TAB for FNaF World)", "touchAll"),
        toggle("Menu sounds", "Small clicks when you move around", "sound"),
        toggle("Reduce motion", "Turn off sliding and background movement", "reduce"));
    }

    els[id].panel.dataset.view = id === "games" ? state.view : "";
    if (id === "games") applyBgToPanel(els[id].panel);
    if (id === "games") {
      const t = state.view === "library" ? "My Games" : state.view === "achievements" ? "Achievements" : "Games";
      els[id].panel.replaceChildren(head({ title: t }), body, gamesFoot());
    } else els[id].panel.replaceChildren(head(b), body, foot(id));
  }

  function refresh() { build(state.blade); }

  function drawWalls() {
    const host = document.getElementById("blades");
    ["l", "r"].forEach((side) => {
      let w = host.querySelector(".wall." + side);
      if (!w) {
        w = document.createElement("div"); w.className = "wall " + side;
        w.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "svg"));
        host.appendChild(w);
      }
      const W = w.clientWidth, H = w.clientHeight;
      if (!W || !H) return;
      const r = HRYBlades.inner(W, H, { id: "wall" + side, rank: 0, plate: false });
      const svg = w.firstChild;
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      svg.setAttribute("preserveAspectRatio", "none");
      svg.innerHTML = "<defs>" + r.defs + "</defs>" + r.body;
    });
  }

  function tintOf(n) {
    if (state.blade === "games") { const p = bgPreset(); return n === 2 ? p.c2 : p.c1; }
    const m = { market: ["#ff9933", "#b8330c"], games: ["#63c04c", "#3a9636"], search: ["#56b6f7", "#154f96"], settings: ["#a7b0ba", "#434c56"] }[state.blade] || ["#74d648", "#246e16"];
    return m[n === 2 ? 1 : 0];
  }

  // Blades are always drawn at the rail width; measuring the box mid-transition gave wrong sizes.
  function railPx() { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--rail")) || 66; }

  function drawBlades() {
    if (!window.HRYBlades) return;
    drawWalls();
    const idx = BLADES.findIndex((b) => b.id === state.blade);
    BLADES.forEach((b, i) => {
      const tab = els[b.id].blade.querySelector(".tab");
      if (!tab) return;
      const W = railPx(), H = tab.clientHeight;
      if (!W || !H) return;
      const isAct = i === idx;
      const dist = Math.abs(i - idx) - 1;            // 0 = next to the active blade
      const rank = isAct ? 2 : Math.max(1, 2 - dist);
      const r = HRYBlades.inner(W, H, { id: "bl" + i, rank, sagScale: rank === 2 ? 0.9 : 1, tint: tintOf(), tint2: tintOf(2), tintAmt: 1.7, active: isAct });
      let svg = tab.querySelector("svg");
      if (!svg) { svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); tab.insertBefore(svg, tab.firstChild); }
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      svg.setAttribute("preserveAspectRatio", "none");
      svg.innerHTML = "<defs>" + r.defs + "</defs>" + r.body;
    });
  }
  window.addEventListener("resize", drawBlades);
  root.addEventListener("transitionend", (e) => { if (e.propertyName === "flex-grow") drawBlades(); });

  function go(id) {
    if (!els[id]) return;
    const changed = id !== state.blade;
    state.blade = id;
    if (id === "games" && changed) state.view = "home";
    const idx = BLADES.findIndex((b) => b.id === id);
    BLADES.forEach((b, i) => {
      const { blade } = els[b.id];
      blade.classList.toggle("active", i === idx);
      blade.classList.toggle("left", i < idx);
      blade.classList.toggle("right", i > idx);
      blade.classList.toggle("adj-active", Math.abs(i - idx) === 1);
      blade.style.zIndex = i < idx ? String(20 - i) : i > idx ? String(10 + i) : "1";
    });
    dash.dataset.blade = id;
    build(id);
    drawBlades();
    if (changed) tick(440, 0.08);
  }

  function applyPrefs() { document.body.classList.toggle("reduce", !!state.reduce); applyBg(); }

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

  setInterval(() => { document.querySelectorAll(".clock").forEach((c) => (c.textContent = clockText())); }, 20000);

  applyPrefs();
  go("games");
  fetch("games.json?v=4", { cache: "no-cache" })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((d) => {
      state.games = Array.isArray(d.games) ? d.games : [];
      state.sel = state.games[0] ? state.games[0].id : null;
      refresh();
    })
    .catch(() => { state.error = true; refresh(); });
  fetch("achievements.json?v=1", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => { if (d && Array.isArray(d.games)) { state.ach = d.games; refresh(); } })
    .catch(() => {});
})();
