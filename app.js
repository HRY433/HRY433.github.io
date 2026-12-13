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
    { id: "green",  label: "Classic Green",  c1: "#5fe03a", c2: "#1d9a25" },
    { id: "orange", label: "Orange",         c1: "#ffa21f", c2: "#ea5a06" },
    { id: "blue",   label: "Blue",           c1: "#3aa8ff", c2: "#1450d6" },
    { id: "purple", label: "Purple",         c1: "#b07aff", c2: "#5a1fe0" },
    { id: "gold",   label: "Gold",           c1: "#ffe02a", c2: "#f08a00" },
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
    { id: "market",   label: "hry live",    title: "HRY Live" },
    { id: "games",    label: "games",       title: "Games" },
    { id: "search",   label: "media",       title: "Media" },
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
    user:    '<circle cx="9" cy="5" r="2.6"/><path d="M4.5 10.5h13l-1.6 9.5H6.1z"/>',
    arcade:  '<rect x="5" y="3" width="14" height="18" rx="2"/><rect x="8" y="6" width="8" height="5"/><circle cx="9" cy="15.5" r="1"/><path d="M13 15.5h3"/>',
    cog:     '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
    music:   '<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2.4"/><circle cx="17" cy="16" r="2.4"/>',
    pic:     '<rect x="3" y="6.5" width="18" height="13" rx="2"/><circle cx="12" cy="13" r="3.2"/><path d="M8 6.5L9.2 4.5h5.6L16 6.5"/>',
    video:   '<rect x="3" y="7" width="13" height="10" rx="2"/><path d="M16 11l5-3v8l-5-3z"/>',
    bgimg:   '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="16.5" cy="8.5" r="1.3"/>',
    store:   '<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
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
    view: "home",      // Games blade: "home" | "library" | "achievements"
    media: { items: [] },                  // from media.json (also the catalog HRY Live will reuse)
    mdl: store.get("mediaDl", []),         // downloaded media ids (HRY Live adds here)
    mfav: store.get("mediaFav", []),
    lview: "home", lmenu: 0, lstore: 0, lsel: null, ltab: "all", libTag: "", arcSel: 0, sview: "home", smenu: 0, slist: 0,
    mview: "home",     // Media blade: "home" | "cat"
    mcat: "music", mfilter: "all", msel: null, mmenu: 0,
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

  // Icon PNGs (your recreations) in assets/. Names without an entry keep the drawn SVG.
  const ICON_ASSETS = {
    stick: "assets/library.png", gamepad: "assets/gamepad.png", trophy: "assets/trophy.png", arcade: "assets/arcade.png",
    store: "assets/store.png", history: "assets/history.png", demos: "assets/demos.png", music: "assets/music.png", redeem: "assets/redeem.png", featured: "assets/featured.png", pic: "assets/pictures.png", video: "assets/videos.png",
    bgimg: "assets/backgrounds.png", user: "assets/profile.png", cog: "assets/console.png", sysinfo: "assets/sysinfo.png",
    starEmpty: "assets/star.png", secret: "assets/ach-secret.png", unearned: "assets/ach-locked.png",
  };
  const BUTTON_ASSETS = { A: "assets/btn-a.png", B: "assets/btn-b.png", X: "assets/btn-x.png", Y: "assets/btn-y.png" };
  // Assets load in the background; until one is confirmed, its drawn SVG is shown instead (no broken images).
  const ASSET_OK = {};
  function preloadAssets() {
    const all = [...Object.values(ICON_ASSETS), ...Object.values(BUTTON_ASSETS), "assets/btn-off.png"];
    Promise.all(all.map((src) => new Promise((res) => {
      const im = new Image();
      im.onload = () => { ASSET_OK[src] = true; res(); };
      im.onerror = () => { ASSET_OK[src] = false; res(); };
      im.src = src;
    }))).then(() => { if (typeof refresh === "function") refresh(); });
  }
  function icon(name, cls) {
    const t = document.createElement("template");
    const useAsset = ICON_ASSETS[name] && ASSET_OK[ICON_ASSETS[name]] === true;
    const body = useAsset ? `<image href="${ICON_ASSETS[name]}" x="0" y="0" width="24" height="24" preserveAspectRatio="xMidYMid meet"/>` : (ICONS[name] || ICONS.gamepad);
    t.innerHTML = `<svg class="i ${cls || ""}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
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

  function badge(letter, off) {
    const want = off ? "assets/btn-off.png" : BUTTON_ASSETS[letter];
    const src = want && ASSET_OK[want] === true ? want : null;
    if (src) return h("span", { class: `bb pngbtn ${letter.toLowerCase()}` + (off ? " off" : ""), "aria-hidden": "true" }, h("img", { src, alt: "" }), off ? null : h("i", { class: "bl" }, letter));
    return h("span", { class: `bb ${letter.toLowerCase()}` + (off ? " off" : ""), "aria-hidden": "true" }, letter);
  }
  function hint(letter, text, onClick) {
    const b = h("button", { class: "hint", type: "button" }, badge(letter), text);
    b.addEventListener("click", onClick);
    return b;
  }

  // Category chips come from the games' "tag" ids (same ids the store and arcade use).
  function tagsOf(list) { return [...new Set(list.map((g) => g.tag).filter(Boolean))].sort(); }
  function libTags() { return tagsOf(state.games.filter((g) => isDownloaded(g.id))); }
  function tagChips(tags, cur, onPick) {
    const wrap = h("div", { class: "xtabs xchips", role: "tablist", "aria-label": "Categories" });
    ["All", ...tags].forEach((t) => {
      const val = t === "All" ? "" : t;
      const b = h("button", { class: "xtab xchip" + ((cur || "") === val ? " on" : ""), type: "button", role: "tab", "aria-selected": String((cur || "") === val) }, t);
      b.addEventListener("click", () => onPick(val));
      wrap.append(b);
    });
    return wrap;
  }
  function poolForBlade(id) {
    if (id === "market") return state.games;
    let lib = state.games.filter((g) => isDownloaded(g.id));
    if (id === "games" && state.libTag) lib = lib.filter((g) => (g.tag || "").toLowerCase() === state.libTag.toLowerCase());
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
        const goMarket = h("button", { class: "btn", type: "button" }, "Get in HRY Live");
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
    if (id === "games") left.append(hint("Y", "HRY Live", () => go("market")));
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
    { label: "HRY Live Arcade", icon: "arcade", desc: () => "Play all the arcade games, or download more.",                       act: () => { state.view = "arcade"; state.arcSel = 0; tick(780, 0.08); refresh(); } },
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

  function openLibrary(filter, tag) {
    state.view = "library";
    state.libTag = tag || "";
    state.filter = filter || "all";
    const list = poolForBlade("games");
    state.sel = list[0] ? list[0].id : state.sel;
    tick(780, 0.08);
    refresh();
  }
  function backHome() { state.view = (state.view === "library" && state.libTag) ? "arcade" : "home"; if (state.view === "home") state.libTag = ""; tick(480, 0.07); refresh(); }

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
    const lib = state.view === "library", ach = state.view === "achievements", arc = state.view === "arcade";
    const list = lib ? poolForBlade("games") : [];
    const cur = lib ? currentGame(list) : null;
    const left = h("div", { class: "xf-col l" },
      xorb("Y", lib ? "Download Games" : "", () => openLive("games"), "l"),
      xorb("X", lib ? (cur ? (isFav(cur.id) ? "Unfavorite" : "Favorite") : "") : (ach || arc) ? "" : "Settings", lib ? () => cur && toggleFav(cur.id) : () => go("settings"), "l"));
    const right = h("div", { class: "xf-col r" },
      xorb("B", lib || ach || arc ? "Back" : "", backHome, "r"),
      xorb("A", lib ? (cur ? "Play" : "") : "Select", activateSelection, "r"));
    return h("div", { class: "foot xfoot" }, left, right);
  }

  function activateSelection() {
    if (state.blade !== "games") return;
    if (state.view === "home") { const it = HOME_ITEMS[state.menuSel]; if (it) it.act(); return; }
    if (state.view === "arcade") { const it = arcadeItems()[state.arcSel]; if (it && !it.off) it.act(); else if (it) tick(300, 0.05); return; }
    if (state.view === "achievements") {
      const l = achList(state.achGame);
      if (!l.length) return;
      const i = l.findIndex((a) => a.id === state.achSel);
      state.achSel = l[(i + 1) % l.length].id; tick(520, 0.05); refresh(); return;
    }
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

  // ----- shared by the Games and Media home screens -----
  function profileCard() {
    const played = Object.keys(state.played).filter((id) => isDownloaded(id)).length;
    const nameIn = h("input", { class: "name-input", type: "text", maxlength: "24", value: state.user, "aria-label": "Player name" });
    nameIn.addEventListener("change", (e) => {
      state.user = e.target.value.trim() || "Player";
      store.set("accountUser", state.user);
    });
    const stars = h("span", { class: "stars", "aria-label": `${Math.min(5, played)} of 5` });
    for (let i = 0; i < 5; i++) stars.append(icon(i < Math.min(5, played) ? "starfill" : "starEmpty"));
    const card = h("div", { class: "pcard" },
      h("div", { class: "pbar" }, nameIn, h("span", { class: "pico", "aria-hidden": "true" }, icon("user"))),
      h("div", { class: "pbody" },
        renderAvatarOrb(),
        h("div", { class: "pstats" },
          h("div", {}, h("span", {}, "Rep"), stars),
          h("div", {}, h("span", {}, h("b", { class: "gdot" }, h("img", { src: "assets/gscore.png", alt: "" })), "amerscore"), h("em", {}, String(achTotals("all").got))),
          h("div", {}, h("span", {}, "Zone"), h("em", {}, uid ? "Cloud" : "Local")))));
    return card;
  }
  function buildMenu(items, sel, setSel, label) {
    const menu = h("div", { class: "mlist", role: "listbox", "aria-label": label, style: `--sel:${sel}` });
    items.forEach((it, i) => {
      const r = h("button", { class: "mrow" + (i === sel ? " sel" : i === sel - 1 ? " above" : i === sel + 1 ? " below" : "") + (it.off ? " off" : "") + (/\n/.test(it.label) ? " two" : ""), type: "button", role: "option", "aria-selected": String(i === sel) },
        it.icon ? icon(it.icon) : null, h("span", {}, it.label));
      r.addEventListener("click", () => {
        if (i === sel) it.act();
        else { setSel(i); tick(520, 0.05); refresh(); }
      });
      menu.append(r);
    });
    return menu;
  }
  function xfoot(L) {   // L = { Y:[label, fn], X:[...], B:[...], A:[...] }; empty label = disabled orb
    const o = (k, side) => xorb(k, (L[k] || [])[0], (L[k] || [])[1], side);
    return h("div", { class: "foot xfoot" }, h("div", { class: "xf-col l" }, o("Y", "l"), o("X", "l")), h("div", { class: "xf-col r" }, o("B", "r"), o("A", "r")));
  }

  function discBar() {
    return h("div", { class: "disc", "aria-hidden": "true" }, h("span", { class: "disc-orb" }, h("i")), h("span", { class: "disc-t" }, "Unrecognized Disc"));
  }
  function buildGamesHome() {
    const card = profileCard();

    state.menuSel = Math.max(0, Math.min(HOME_ITEMS.length - 1, state.menuSel));
    const menu = buildMenu(HOME_ITEMS, state.menuSel, (i) => { state.menuSel = i; }, "Games menu");

    const cur = HOME_ITEMS[state.menuSel];
    return h("div", { class: "body xhome" },
      h("div", { class: "xl" }, card, menu),
      h("div", { class: "xr" }, brandBlock(), h("p", { class: "mdesc" }, cur.desc())), discBar());
  }

  // ----- HRY Live Arcade: every game tagged "Arcade" -----
  const arcadeGames = () => state.games.filter((g) => (g.tag || "").toLowerCase() === "arcade");
  const lastArcade = () => arcadeGames().filter((g) => isDownloaded(g.id) && state.played[g.id]).sort((a, b) => state.played[b.id] - state.played[a.id])[0] || null;
  function arcadeItems() {
    const mine = arcadeGames().filter((g) => isDownloaded(g.id)), last = lastArcade();
    return [
      { label: "My Arcade Games", icon: "arcade", off: !mine.length, title: "My Arcade Games",
        text: mine.length ? `Play the ${plural(mine.length, "arcade game")} in your library.` : "You don't have any Arcade games in your library. Select Download Games to get one!", act: () => openLibrary("all", "Arcade") },
      { label: "Download Games", icon: "store", title: "Download Games", text: "Browse arcade games in HRY Live and add them to your library.", act: () => openLive("games") },
      { label: "Last Played Game:\n" + (last ? last.title : "None"), icon: "stick", off: !last, title: "Last Played Game", text: last ? `Jump back into ${last.title}.` : "You haven't played an arcade game yet.", act: () => last && openGame(last) },
    ];
  }
  function buildArcade() {
    const items = arcadeItems();
    state.arcSel = Math.max(0, Math.min(items.length - 1, state.arcSel));
    const menu = buildMenu(items, state.arcSel, (i) => { state.arcSel = i; }, "Arcade menu");
    const cur = items[state.arcSel];
    const g = arcadeGames()[0];
    const banner = h("div", { class: "abanner", "aria-hidden": "true" });
    if (g && isImageSrc(g.banner)) { const im = h("img", { src: g.banner, alt: "" }); im.addEventListener("error", () => im.remove()); banner.append(im); }
    banner.append(h("span", {}, "HRY LIVE"));
    return h("div", { class: "body xhome xarc" },
      h("div", { class: "xl" }, banner, menu),
      h("div", { class: "xr" }, h("div", { class: "abrand" }, h("small", {}, "HRY LIVE"), h("b", {}, "ARCADE")), h("div", { class: "rpane" }, h("h3", {}, cur.title), h("p", { class: "mdesc" }, cur.text))));
  }

  function buildGamesLibrary() {
    const tabs = h("div", { class: "xtabs", role: "tablist" },
      ...[["all", "All Games"], ["recent", "Recently Played"], ["fav", "Favorites"]].map(([k, t]) => {
        const b = h("button", { class: "xtab" + (state.filter === k ? " on" : ""), type: "button", role: "tab", "aria-selected": String(state.filter === k) }, t);
        b.addEventListener("click", () => { state.filter = k; const l = poolForBlade("games"); state.sel = l[0] ? l[0].id : state.sel; tick(560, 0.05); refresh(); });
        return b;
      }));
    const list = poolForBlade("games");
    const chips = tagChips(libTags(), state.libTag, (v) => { state.libTag = v; state.sel = null; tick(560, 0.05); refresh(); });
    const head = h("div", { class: "xtabwrap" }, tabs, chips);
    if (state.error) return h("div", { class: "body xlib" }, head, h("p", { class: "err" }, icon("info"), "Couldn't load games.json."));
    if (!list.length) {
      const msg = state.filter === "all" ? "Your library is empty. Press Y to open HRY Live and download a game."
        : state.filter === "fav" ? "No favorites yet. Select a game and press X to favorite it."
        : "You haven't played anything yet.";
      return h("div", { class: "body xlib" }, head, h("p", { class: "empty" }, icon("info"), msg));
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
        h("div", { class: "xc-t" }, cur.by ? h("span", {}, cur.by) : h("span", {}, cur.title), cur.players ? h("span", {}, cur.players) : null)),
      h("div", { class: "xc-h" }, "Description"),
      h("div", { class: "xc-d" }, h("p", {}, cur.description || "No description."), play));
    return h("div", { class: "body xlib" }, head,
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

    const rows = h("div", { class: "xlist", role: "listbox", "aria-label": "Games" });
    games.forEach((g) => {
      const tt = achTotals(g.id);
      const r = h("button", { class: "xrow" + (g.id === cur.id ? " sel" : ""), type: "button", role: "option", "aria-selected": String(g.id === cur.id), "data-id": g.id, title: g.title },
        g.id === "all" ? h("span", { class: "thumb" }, icon("trophy")) : renderGameThumb({ icon: g.icon }),
        h("span", { class: "nm" }, g.title), h("span", { class: "tg" }, `${tt.got}/${tt.tot}`));
      r.addEventListener("click", () => { state.achGame = g.id; state.achSel = null; tick(520, 0.05); refresh(); });
      rows.append(r);
    });

    const sum = h("div", { class: "asum" },
      h("div", {}, h("strong", {}, cur.title), h("span", {}, plural(t.n, "achievement"))),
      h("div", { class: "ascore" }, `${t.got} / ${t.tot}`, h("b", { class: "gdot" }, h("img", { src: "assets/gscore.png", alt: "" }))));

    let grid;
    if (!list.length) {
      grid = h("p", { class: "empty" }, icon("info"), state.ach.length ? "No achievements for this game yet." : "No achievements yet. Add them to achievements.json.");
    } else {
      grid = h("div", { class: "agrid" }, ...list.map((a) => {
        const got = !!state.unlocked[a.id];
        const b = h("button", { class: "atile" + (got ? " got" : " lock") + (sel && sel.id === a.id ? " on" : ""), type: "button", "aria-label": a.title });
        const inner = h("span", { class: "ai" });
        if (isImageSrc(a.icon)) { const im = h("img", { src: a.icon, alt: "" }); im.addEventListener("error", () => inner.replaceChildren(icon("trophy"))); inner.append(im); }
        else inner.append(icon(got ? "trophy" : a.secret ? "secret" : "unearned"));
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
    const idx = games.indexOf(cur);
    const card = h("aside", { class: "xcard xach2" }, h("div", { class: "xc-h" }, "Achievements"), sum, grid, detail);
    return h("div", { class: "body xlib xach" }, h("div", { class: "xgrid" },
      h("div", { class: "xl2" }, rows, h("p", { class: "xcount" }, `${idx + 1} of ${games.length}`)),
      card));
  }

  // ---------- Media blade ----------
  const MEDIA_CATS = [
    { cat: "music",       label: "Music",       all: "All Music",       icon: "music", desc: "Listen to the music you downloaded from HRY Live.", act: "Play" },
    { cat: "pictures",    label: "Pictures",    all: "All Pictures",    icon: "pic",   desc: "View the pictures you downloaded from HRY Live.",   act: "View" },
    { cat: "videos",      label: "Videos", title: "Video",      all: "All Videos",      icon: "video", desc: "Watch videos, trailers and more.",                  act: "Play" },
    { cat: "backgrounds", label: "Backgrounds", all: "All Backgrounds", icon: "bgimg", desc: "Change the look of your Games screen.",             act: "Set Background" },
  ];
  const MEDIA_HOME = [
    ...MEDIA_CATS.map((c) => ({ label: c.label, icon: c.icon, desc: () => c.desc, act: () => openMediaCat(c.cat) })),
    { label: "Get Media", icon: "store", desc: () => "Find more media in HRY Live.", act: () => openLive("media") },
  ];
  const mcatOf = (cat) => MEDIA_CATS.find((c) => c.cat === cat) || MEDIA_CATS[0];
  const mediaAvail = (it) => !!it.local || state.mdl.includes(it.id);
  const isMFav = (id) => state.mfav.includes(id);
  function mediaPool(cat) {
    let l = state.media.items.filter((i) => i.category === cat && mediaAvail(i));
    if (cat === "backgrounds") l = [...BG_PRESETS.map((p) => ({ id: "bg-" + p.id, category: "backgrounds", title: p.label, preset: p.id, description: "Built-in colour background." })), ...l];
    return state.mfilter === "fav" ? l.filter((i) => isMFav(i.id)) : l;
  }
  const mediaCur = (list) => list.find((i) => i.id === state.msel) || list[0] || null;
  function mediaThumb(it, cls) {
    const wrap = h("span", { class: "thumb" + (it.preset ? " sw" : "") + (cls ? " " + cls : "") });
    const fallback = () => wrap.replaceChildren(icon(mcatOf(it.category).icon));
    if (it.preset) {
      const p = BG_PRESETS.find((x) => x.id === it.preset) || BG_PRESETS[0];
      wrap.style.background = `linear-gradient(135deg, ${p.c1}, ${p.c2})`;
      return wrap;
    }
    const src = it.thumb || (it.category === "pictures" || it.category === "backgrounds" ? it.src : "");
    if (isImageSrc(src)) { const im = h("img", { src, alt: "" }); im.addEventListener("error", fallback); wrap.append(im); }
    else fallback();
    return wrap;
  }
  // HRY Live reuses this: media.json items carry a "cache" spec ({ name, urls }) for the Cache Storage entry.
  function mediaCacheSpec(it) { return it.cache || { name: `media-${it.id}-v1`, urls: [it.src, it.thumb].filter(Boolean) }; }
  function setMediaInstalled(id, on) {
    state.mdl = on ? [...new Set([...state.mdl, id])] : state.mdl.filter((x) => x !== id);
    store.set("mediaDl", state.mdl);
    if (state.blade === "search") refresh();
  }
  window.HRY = Object.assign(window.HRY || {}, { media: { catalog: () => state.media, isInstalled: (id) => state.mdl.includes(id), setInstalled: setMediaInstalled, cacheSpec: (id) => { const it = state.media.items.find((x) => x.id === id); return it ? mediaCacheSpec(it) : null; } } });

  function flash(title, sub) {
    const t = h("div", { class: "toast", role: "status" }, badge("A"), h("div", {}, h("strong", {}, title), h("span", {}, sub || "")));
    document.body.append(t); tick(900, 0.12);
    setTimeout(() => t.classList.add("out"), 2600); setTimeout(() => t.remove(), 3200);
  }
  function closeViewer() { const v = document.getElementById("mviewer"); if (v) v.remove(); }
  function openViewer(it) {
    closeViewer();
    const stage = h("div", { class: "mv-stage" });
    if (it.category === "pictures") stage.append(h("img", { src: it.src, alt: it.title }));
    else if (it.category === "videos") stage.append(h("video", { src: it.src, controls: true, autoplay: true, playsinline: true }));
    else stage.append(mediaThumb(it, "mv-cover"), h("audio", { src: it.src, controls: true, autoplay: true }));
    const back = h("button", { class: "p-btn", type: "button" }, "Back");
    back.addEventListener("click", closeViewer);
    document.body.append(h("section", { id: "mviewer", class: "player mview", "aria-label": it.title }, h("div", { class: "player-bar" }, back, h("span", { class: "p-title" }, it.title)), stage));
    tick(780, 0.09);
  }
  function mediaAct(it) {
    if (!it) return;
    if (it.category === "backgrounds") {
      if (it.preset) state.bg = it.preset;
      else if (it.src) { state.bgImg = it.src; state.bg = "image"; store.set("bgImg", state.bgImg); }
      else return;
      store.set("bg", state.bg); applyBg(); flash("Background set", it.title); refresh();
    } else if (it.src) openViewer(it);
  }
  function openMediaCat(cat) { state.mview = "cat"; state.mcat = cat; state.mfilter = "all"; const l = mediaPool(cat); state.msel = l[0] ? l[0].id : null; tick(780, 0.08); refresh(); }
  function mediaBack() { closeViewer(); state.mview = "home"; tick(480, 0.07); refresh(); }
  function toggleMFav(id) { state.mfav = isMFav(id) ? state.mfav.filter((x) => x !== id) : [...state.mfav, id]; store.set("mediaFav", state.mfav); tick(isMFav(id) ? 820 : 480, 0.07); refresh(); }
  function activateMedia() {
    if (state.blade !== "search") return;
    if (state.mview === "home") { const it = MEDIA_HOME[state.mmenu]; if (it) it.act(); return; }
    mediaAct(mediaCur(mediaPool(state.mcat)));
  }

  function mediaFoot() {
    if (state.mview === "home") return xfoot({ X: ["Settings", () => go("settings")], A: ["Select", activateMedia] });
    const cur = mediaCur(mediaPool(state.mcat));
    return xfoot({ Y: ["Get Media", () => openLive("media")], X: cur ? [isMFav(cur.id) ? "Unfavorite" : "Favorite", () => toggleMFav(cur.id)] : [],
      B: ["Back", mediaBack], A: cur ? [mcatOf(state.mcat).act, activateMedia] : [] });
  }

  function buildMediaHome() {
    state.mmenu = Math.max(0, Math.min(MEDIA_HOME.length - 1, state.mmenu));
    const menu = buildMenu(MEDIA_HOME, state.mmenu, (i) => { state.mmenu = i; }, "Media menu");
    return h("div", { class: "body xhome" },
      h("div", { class: "xl" }, profileCard(), menu),
      h("div", { class: "xr" }, brandBlock(), h("p", { class: "mdesc" }, MEDIA_HOME[state.mmenu].desc())), discBar());
  }

  function buildMediaCat() {
    const m = mcatOf(state.mcat);
    const tabs = h("div", { class: "xtabs", role: "tablist" },
      ...[["all", m.all], ["fav", "Favorites"]].map(([k, t]) => {
        const b = h("button", { class: "xtab" + (state.mfilter === k ? " on" : ""), type: "button", role: "tab", "aria-selected": String(state.mfilter === k) }, t);
        b.addEventListener("click", () => { state.mfilter = k; const l = mediaPool(m.cat); state.msel = l[0] ? l[0].id : null; tick(560, 0.05); refresh(); });
        return b;
      }));
    const list = mediaPool(m.cat);
    if (!list.length) {
      if (state.mfilter === "all") return h("div", { class: "body xempty" }, h("p", {}, `No ${m.label.toLowerCase()} found.`));
      return h("div", { class: "body xlib mlib" }, tabs, h("p", { class: "empty" }, icon("info"), "No favorites yet. Select an item and press X to favorite it."));
    }
    const cur = mediaCur(list), idx = list.indexOf(cur);
    const rows = h("div", { class: "xlist", role: "listbox", "aria-label": m.label });
    list.forEach((it) => {
      const r = h("button", { class: "xrow" + (it === cur ? " sel" : ""), type: "button", role: "option", "aria-selected": String(it === cur), "data-id": it.id },
        mediaThumb(it), h("span", { class: "nm" }, it.title), isMFav(it.id) ? icon("starfill", "fv") : null);
      r.addEventListener("click", () => { if (it === cur) mediaAct(it); else { state.msel = it.id; tick(520, 0.05); refresh(); } });
      rows.append(r);
    });
    const act = h("button", { class: "xplay", type: "button", id: "play" }, icon(m.cat === "backgrounds" ? "bgimg" : m.cat === "pictures" ? "pic" : "play"), m.act);
    act.addEventListener("click", () => mediaAct(cur));
    const card = h("aside", { class: "xcard" },
      h("div", { class: "xc-h" }, m.label),
      h("div", { class: "xc-top" }, mediaThumb(cur), h("div", { class: "xc-t" }, h("span", {}, cur.by || cur.title), cur.size ? h("span", {}, cur.size) : null)),
      h("div", { class: "xc-h" }, "Description"),
      h("div", { class: "xc-d" }, h("p", {}, cur.description || "No description."), act));
    return h("div", { class: "body xlib mlib" }, tabs,
      h("div", { class: "xgrid" }, h("div", { class: "xl2" }, rows, h("p", { class: "xcount" }, `${idx + 1} of ${list.length}`)), card));
  }

  window.addEventListener("keydown", (e) => {
    if (state.activeGame || state.blade !== "search" || document.getElementById("mviewer")) return;
    const t = e.target;
    if (t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
    const k = e.key;
    if (state.mview === "home") {
      if (k === "ArrowDown" || k === "ArrowUp") { const n = MEDIA_HOME.length; state.mmenu = (state.mmenu + (k === "ArrowDown" ? 1 : n - 1)) % n; tick(520, 0.05); refresh(); e.preventDefault(); }
      else if (k === "Enter") { activateMedia(); e.preventDefault(); }
    } else {
      const list = mediaPool(state.mcat), i = list.indexOf(mediaCur(list));
      if (k === "ArrowDown" || k === "ArrowUp") {
        const n = list.length; if (!n) return;
        state.msel = list[(i + (k === "ArrowDown" ? 1 : n - 1)) % n].id; tick(520, 0.05); refresh(); e.preventDefault();
        const el = els.search.panel.querySelector(".xrow.sel"); if (el) el.scrollIntoView({ block: "nearest" });
      } else if (k === "ArrowLeft" || k === "ArrowRight") {
        state.mfilter = state.mfilter === "all" ? "fav" : "all"; const l = mediaPool(state.mcat); state.msel = l[0] ? l[0].id : null; tick(560, 0.05); refresh(); e.preventDefault();
      } else if (k === "Enter") { activateMedia(); e.preventDefault(); }
      else if (k === "Escape" || k === "Backspace") { mediaBack(); e.preventDefault(); }
    }
  });
  window.addEventListener("keydown", (e) => { if (e.key === "Escape" && document.getElementById("mviewer")) closeViewer(); });

  // ---------- Settings blade (laid out like the System blade) ----------
  const onOff = (k) => (state[k] ? "On" : "Off");
  function flip(k) { state[k] = !state[k]; store.set(k, state[k]); applyPrefs(); tick(700, 0.08); refresh(); }
  function avatarPane() {
    const sel = h("select", { "aria-label": "Choose avatar" }, ...AVATAR_PRESETS.map((p) => h("option", { value: p.src, selected: state.avatar === p.src }, p.label)));
    sel.addEventListener("change", async () => { state.avatar = sel.value; await syncAccountData(); refresh(); });
    const st = h("span", { class: "note" });
    const up = h("input", { type: "file", accept: "image/*" });
    up.addEventListener("change", async () => {
      const f = up.files && up.files[0]; if (!f) return;
      st.textContent = "Resizing...";
      try { state.avatar = await resizeImageFile(f); await syncAccountData(); refresh(); } catch (_) { st.textContent = "Couldn't use that image."; }
    });
    return h("div", { class: "avatar-box" }, renderAvatarOrb(), sel, up, st);
  }
  function accountPane() {
    const uIn = h("input", { type: "text", placeholder: "Username", value: uid ? state.user : "" });
    const cIn = h("input", { type: "password", placeholder: "Shared code (6+ chars)" });
    const status = h("p", { class: "note" }, uid ? `Signed in as ${state.user}` : "Sign in or create an account with username + code.");
    const go1 = h("button", { class: "btn", type: "button" }, "Sign In / Create");
    go1.addEventListener("click", async () => { go1.disabled = true; status.textContent = await signInOrCreate(uIn.value, cIn.value); go1.disabled = false; refresh(); });
    return h("div", { class: "acc-card" }, uIn, cIn, go1, status);
  }
  const SETTINGS = [
    { label: "Profile", icon: "user", desc: "Edit your HRY profile, including:", bullets: ["Avatar", "Account & cloud saves"], items: [
      { label: "Avatar", cur: () => (isImageSrc(state.avatar) ? "Custom" : "Default"), desc: "Choose the picture shown on your player card.", pane: avatarPane },
      { label: "Account", cur: () => (uid ? "Signed in as " + state.user : "Local"), desc: "Sign in or create an account to sync saves, library and achievements.", pane: accountPane } ] },
    { label: "Console Settings", icon: "cog", desc: "Edit your HRY settings, including:", bullets: ["Touch overlay", "Menu sounds", "Reduce motion"], items: [
      { label: "Touch Overlay", cur: () => onOff("touchAll"), desc: "Show on-screen keys for games that define them (like TAB for FNaF World).", act: () => flip("touchAll") },
      { label: "Menu Sounds", cur: () => onOff("sound"), desc: "Small clicks when you move around.", act: () => flip("sound") },
      { label: "Reduce Motion", cur: () => onOff("reduce"), desc: "Turn off sliding and background movement.", act: () => flip("reduce") } ] },
    { label: "System Info", icon: "info", desc: "See information about HRY Arcade, including:", bullets: ["Library size", "Cloud status"], items: [
      { label: "Library", cur: () => `${libCount()} of ${state.games.length} games`, desc: "Games downloaded to your library." },
      { label: "Cloud", cur: () => (uid ? "Connected" : "Local only"), desc: "Cloud saves need an account." } ] },
  ];
  function settingsFoot() {
    const it = state.sview === "list" ? SETTINGS[state.smenu].items[state.slist] : null;
    const signOut = uid && auth ? ["Sign Out", () => auth.signOut().then(() => { uid = null; refresh(); })] : [];
    if (state.sview === "home") return xfoot({ X: signOut, A: ["Select", activateSettings] });
    return xfoot({ B: ["Back", settingsBack], A: it && it.act ? ["Select", activateSettings] : [] });
  }
  function settingsBack() { state.sview = "home"; tick(480, 0.07); refresh(); }
  function activateSettings() {
    if (state.blade !== "settings") return;
    if (state.sview === "home") { state.sview = "list"; state.slist = 0; tick(780, 0.08); refresh(); return; }
    const it = SETTINGS[state.smenu].items[state.slist]; if (it && it.act) it.act();
  }
  function buildSettings() {
    state.smenu = Math.max(0, Math.min(SETTINGS.length - 1, state.smenu));
    const S = SETTINGS[state.smenu];
    if (state.sview === "home") {
      const menu = buildMenu(SETTINGS.map((x) => ({ label: x.label, icon: x.icon, act: activateSettings })), state.smenu, (i) => { state.smenu = i; }, "Settings menu");
      return h("div", { class: "body xhome nocard" }, h("div", { class: "xl" }, menu),
        h("div", { class: "xr" }, h("p", { class: "mdesc" }, S.desc, h("br"), h("br"), ...S.bullets.flatMap((b) => ["\u2022 " + b, h("br")]))));
    }
    state.slist = Math.max(0, Math.min(S.items.length - 1, state.slist));
    const menu = buildMenu(S.items.map((x) => ({ label: x.label, act: x.act || (() => {}) })), state.slist, (i) => { state.slist = i; }, S.label);
    const cur = S.items[state.slist];
    return h("div", { class: "body xhome nocard xl2c" }, h("div", { class: "xl" }, menu),
      h("div", { class: "xr" }, h("div", { class: "rpane" }, h("h3", {}, "Current Setting"), h("p", { class: "cur" }, cur.cur()), cur.pane ? cur.pane() : null, h("p", { class: "mdesc" }, cur.desc))));
  }
  window.addEventListener("keydown", (e) => {
    if (state.activeGame || state.blade !== "settings") return;
    const t = e.target; if (t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
    const k = e.key, home = state.sview === "home";
    const n = home ? SETTINGS.length : SETTINGS[state.smenu].items.length, key = home ? "smenu" : "slist";
    if (k === "ArrowDown" || k === "ArrowUp") { state[key] = (state[key] + (k === "ArrowDown" ? 1 : n - 1)) % n; tick(520, 0.05); refresh(); e.preventDefault(); }
    else if (k === "Enter") { activateSettings(); e.preventDefault(); }
    else if ((k === "Escape" || k === "Backspace") && !home) { settingsBack(); e.preventDefault(); }
  });

  // ---------- HRY Live (orange) ----------
  function openLive(v) { go("market"); state.lview = v; state.lsel = null; state.ltab = "all"; tick(780, 0.08); refresh(); }
  const LIVE_STORE = [
    { label: "Game Downloads", icon: "arcade", view: "games", desc: "Download games to your library." },
    { label: "Demos and Trailers", icon: "demos", view: "trailers", desc: "Trailers and soundtracks." },
    { label: "Themes and Pictures", icon: "bgimg", view: "themes", desc: "Backgrounds and gamer pictures." },
    { label: "Download History", icon: "history", view: "history", desc: "Everything installed on this device." },
    { label: "Redeem Code", icon: "redeem", view: "redeem", desc: "Enter a code to unlock an item." },
  ];
  const LIVE_TITLES = { home: "HRY Live", store: "HRY Live Marketplace", games: "Game Downloads", trailers: "Demos and Trailers", themes: "Themes and Pictures", history: "Download History" };
  const LIVE_CATS = { trailers: ["videos", "music"], themes: ["backgrounds", "pictures"] };
  // Redeem: a code maps to a catalogue item id in media.json ("codes": {"CODE": "item-id"}).
  async function redeemCode() {
    const code = (window.prompt("Enter your code") || "").trim().toUpperCase();
    if (!code) return;
    const id = (state.media.codes || {})[code];
    const it = id && state.media.items.find((x) => x.id === id);
    if (!it) { flash("Invalid code", code); return; }
    flash("Code accepted", it.title);
    await downloadMedia(it);
  }
  async function downloadMedia(it) {
    const spec = mediaCacheSpec(it);
    state.busyId = it.id; refresh();
    try { const c = await caches.open(spec.name); await c.addAll(spec.urls); setMediaInstalled(it.id, true); flash("Downloaded", it.title); }
    catch (_) { flash("Download failed", it.title); }
    state.busyId = null; refresh();
  }
  async function removeMedia(it) { try { await caches.delete(mediaCacheSpec(it).name); } catch (_) {} setMediaInstalled(it.id, false); flash("Removed", it.title); refresh(); }
  function liveItems() {
    const g = (state.liveTag ? state.games.filter((x) => (x.tag || "") === state.liveTag) : state.games).map((x) => ({ key: "g:" + x.id, kind: "game", ref: x, title: x.title, by: x.by, text: x.description, tag: x.tag, installed: isDownloaded(x.id) }));
    const m = state.media.items.map((x) => ({ key: "m:" + x.id, kind: "media", ref: x, title: x.title, by: x.by, text: x.description, tag: mcatOf(x.category).label, installed: state.mdl.includes(x.id), size: x.size }));
    let l = state.lview === "games" ? g : LIVE_CATS[state.lview] ? m.filter((i) => LIVE_CATS[state.lview].includes(i.ref.category)) : [...g, ...m];
    if (state.lview === "history" || state.ltab === "inst") l = l.filter((i) => i.installed);
    return l;
  }
  const liveCur = (l) => l.find((i) => i.key === state.lsel) || l[0] || null;
  function liveAct(it) {
    if (!it || state.busyId) return;
    if (it.kind === "game") downloadGame(it.ref); else downloadMedia(it.ref);
  }
  function liveRemove(it) { if (it && it.installed) { if (it.kind === "game") removeGame(it.ref); else removeMedia(it.ref); } }
  function liveBack() { state.lview = state.lview === "store" ? "home" : "store"; state.lsel = null; state.ltab = "all"; tick(480, 0.07); refresh(); }
  function activateLive() {
    if (state.blade !== "market") return;
    if (state.lview === "home") { state.lview = "store"; tick(780, 0.08); refresh(); return; }
    if (state.lview === "store") {
      const v = LIVE_STORE[state.lstore].view;
      if (v === "redeem") { redeemCode(); return; }
      state.lview = v; state.lsel = null; state.ltab = "all"; tick(780, 0.08); refresh(); return;
    }
    liveAct(liveCur(liveItems()));
  }
  function liveFoot() {
    if (state.lview === "home") return xfoot({ A: ["Select", activateLive] });
    if (state.lview === "store") return xfoot({ B: ["Back", liveBack], A: ["Select", activateLive] });
    const cur = liveCur(liveItems());
    return xfoot({ X: cur && cur.installed ? ["Remove", () => liveRemove(cur)] : [], B: ["Back", liveBack], A: cur ? [cur.installed ? "Re-cache" : "Download", activateLive] : [] });
  }
  function buildLive() {
    if (state.lview === "home") {
      const menu = buildMenu([{ label: "HRY Live Marketplace", icon: "store", act: activateLive }, { label: "Download History", icon: "info", act: () => { state.lview = "history"; refresh(); } }], 0, () => {}, "HRY Live menu");
      return h("div", { class: "body xhome xlive" },
        h("div", { class: "xl" }, profileCard(), menu, h("div", { class: "abanner lbanner", "aria-hidden": "true" }, h("span", {}, "HRY LIVE"))),
        h("div", { class: "xr" }, h("div", { class: "abrand" }, h("small", {}, "HRY"), h("b", {}, "LIVE")), h("p", { class: "mdesc" }, h("b", {}, "HRY Live"), h("br"), "Games. Media. All the downloads. Free, and always yours.")),
        discBar());
    }
    if (state.lview === "store") {
      state.lstore = Math.max(0, Math.min(LIVE_STORE.length - 1, state.lstore));
      const menu = buildMenu(LIVE_STORE.map((x) => ({ label: x.label, icon: x.icon, act: activateLive })), state.lstore, (i) => { state.lstore = i; }, "Marketplace");
      menu.classList.add("tall");
      const feat = state.games.find((g) => !isDownloaded(g.id)) || state.games[0];
      const art = feat && (feat.hero || feat.banner);
      const box = h("div", { class: "lfeat" }, art && isImageSrc(art) ? h("img", { src: art, alt: "", onerror: "this.remove()" }) : null, h("span", {}, feat ? feat.title : "HRY LIVE"));
      return h("div", { class: "body xhome nocard xl2c xstore" }, h("div", { class: "xl" }, menu),
        h("div", { class: "xr" }, h("div", { class: "lfh" }, icon("featured"), h("span", {}, "Featured Downloads")), box));
    }
    const list = liveItems();
    const tabs = state.lview === "history" ? h("div", { class: "xtabs" }, h("span", { class: "xtab on" }, "Installed")) :
      h("div", { class: "xtabs", role: "tablist" }, ...[["all", state.lview === "games" ? "All Games" : "All Items"], ["inst", "Installed"]].map(([k, t]) => {
        const b = h("button", { class: "xtab" + (state.ltab === k ? " on" : ""), type: "button", role: "tab" }, t);
        b.addEventListener("click", () => { state.ltab = k; state.lsel = null; tick(560, 0.05); refresh(); });
        return b;
      }));
    const chips = state.lview === "games" ? tagChips(tagsOf(state.games), state.liveTag, (v) => { state.liveTag = v; state.lsel = null; tick(560, 0.05); refresh(); }) : null;
    const head = chips ? h("div", { class: "xtabwrap" }, tabs, chips) : tabs;
    if (!list.length) return h("div", { class: "body xlib mlib" }, head, h("p", { class: "empty" }, icon("info"), "No items in this category yet. Please come back later."));
    const cur = liveCur(list), idx = list.indexOf(cur), busy = state.busyId === (cur.ref && cur.ref.id);
    const rows = h("div", { class: "xlist", role: "listbox" });
    list.forEach((it) => {
      const r = h("button", { class: "xrow" + (it === cur ? " sel" : ""), type: "button", role: "option", "aria-selected": String(it === cur) },
        h("span", { class: "nm" }, it.title), h("span", { class: "tg" }, it.installed ? "INSTALLED" : "FREE"));
      r.addEventListener("click", () => { if (it === cur) liveAct(it); else { state.lsel = it.key; tick(520, 0.05); refresh(); } });
      rows.append(r);
    });
    const thumb = cur.kind === "game" ? renderGameThumb(cur.ref) : mediaThumb(cur.ref);
    const act = h("button", { class: "xplay", type: "button", disabled: busy }, busy ? "Caching..." : cur.installed ? "Re-cache" : "Download");
    act.addEventListener("click", () => liveAct(cur));
    const acts = [act];
    if (cur.installed) { const rm = h("button", { class: "xplay", type: "button" }, "Remove"); rm.addEventListener("click", () => liveRemove(cur)); acts.push(rm); }
    const card = h("aside", { class: "xcard" }, h("div", { class: "xc-top" }, thumb, h("div", { class: "xc-t" }, h("span", {}, cur.by || cur.title), h("span", {}, [cur.tag, cur.size].filter(Boolean).join(" \u00b7 ")))),
      h("div", { class: "xc-d" }, h("p", {}, cur.text || "No description."), h("div", { class: "xacts" }, ...acts)));
    return h("div", { class: "body xlib mlib llist" }, head, h("div", { class: "xgrid" }, h("div", { class: "xl2" }, rows, h("p", { class: "xcount" }, `${idx + 1} of ${list.length}`)), card));
  }
  window.addEventListener("keydown", (e) => {
    if (state.activeGame || state.blade !== "market") return;
    const t = e.target; if (t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
    const k = e.key, v = state.lview;
    if (k === "Enter") { activateLive(); e.preventDefault(); }
    else if ((k === "Escape" || k === "Backspace") && v !== "home") { liveBack(); e.preventDefault(); }
    else if (k === "ArrowDown" || k === "ArrowUp") {
      const d = k === "ArrowDown" ? 1 : -1;
      if (v === "store") { state.lstore = (state.lstore + d + LIVE_STORE.length) % LIVE_STORE.length; tick(520, 0.05); refresh(); }
      else if (v !== "home") { const l = liveItems(); if (l.length) { const i = l.indexOf(liveCur(l)); state.lsel = l[(i + d + l.length) % l.length].key; tick(520, 0.05); refresh(); } }
      e.preventDefault();
    } else if ((k === "ArrowLeft" || k === "ArrowRight") && v === "games") {
      const seq = ["", ...tagsOf(state.games)], j = Math.max(0, seq.indexOf(state.liveTag || ""));
      state.liveTag = seq[(j + (k === "ArrowRight" ? 1 : seq.length - 1)) % seq.length]; state.lsel = null; tick(560, 0.05); refresh(); e.preventDefault();
    } else if ((k === "ArrowLeft" || k === "ArrowRight") && LIVE_CATS[v]) { state.ltab = state.ltab === "all" ? "inst" : "all"; state.lsel = null; tick(560, 0.05); refresh(); e.preventDefault(); }
    else if (k === "Tab" && (v === "games" || LIVE_CATS[v])) { state.ltab = state.ltab === "all" ? "inst" : "all"; state.lsel = null; tick(560, 0.05); refresh(); e.preventDefault(); }
  });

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
    } else if (state.view === "arcade") {
      const n = arcadeItems().length;
      if (k === "ArrowDown" || k === "ArrowUp") { state.arcSel = (state.arcSel + (k === "ArrowDown" ? 1 : n - 1)) % n; tick(520, 0.05); refresh(); e.preventDefault(); }
      else if (k === "Enter") { activateSelection(); e.preventDefault(); }
      else if (k === "Escape" || k === "Backspace") { backHome(); e.preventDefault(); }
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
        const seq = ["", ...libTags()], j = Math.max(0, seq.indexOf(state.libTag || ""));
        state.libTag = seq[(j + (k === "ArrowRight" ? 1 : seq.length - 1)) % seq.length];
        const l = poolForBlade("games"); state.sel = l[0] ? l[0].id : null;
        tick(560, 0.05); refresh(); e.preventDefault();
      } else if (k === "Tab") {
        const ks = ["all", "recent", "fav"], j = ks.indexOf(state.filter);
        state.filter = ks[(j + (e.shiftKey ? 2 : 1)) % 3];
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
    const mEmpty = id === "search" && state.mview === "cat" && state.mfilter === "all" && !mediaPool(state.mcat).length;
    dash.classList.toggle("sub", (id === "games" && (state.view === "library" || state.view === "achievements")) || (id === "search" && state.mview === "cat" && !mEmpty) || (id === "market" && ["games", "trailers", "themes", "history"].includes(state.lview)));
    dash.classList.toggle("sub2", (id === "games" && state.view === "arcade") || mEmpty || (id === "settings" && state.sview === "list") || (id === "market" && state.lview === "store"));
    let body;

    if (id === "market") {
      body = buildLive();
    } else if (id === "games") {
      body = state.view === "library" ? buildGamesLibrary() : state.view === "achievements" ? buildGamesAchievements() : state.view === "arcade" ? buildArcade() : buildGamesHome();
    } else if (id === "search") {
      body = state.mview === "cat" ? buildMediaCat() : buildMediaHome();
    } else {
      body = buildSettings();
    }

    els[id].panel.dataset.view = id === "games" ? state.view : id === "search" ? "m-" + state.mview : id === "settings" ? "s-" + state.sview : id === "market" ? "l-" + state.lview : "";
    if (id === "games") applyBgToPanel(els[id].panel);
    if (id === "games") {
      const t = state.view === "library" ? (state.libTag ? "Arcade Games" : "My Games") : state.view === "achievements" ? "Achievements" : state.view === "arcade" ? "HRY Live Arcade" : "Games";
      els[id].panel.replaceChildren(head({ title: t }), body, gamesFoot());
    } else if (id === "search") {
      els[id].panel.replaceChildren(head({ title: state.mview === "cat" ? (mcatOf(state.mcat).title || mcatOf(state.mcat).label) : "Media" }), body, mediaFoot());
    } else if (id === "market") {
      els[id].panel.replaceChildren(head({ title: LIVE_TITLES[state.lview] }), body, liveFoot());
    } else if (id === "settings") {
      els[id].panel.replaceChildren(head({ title: state.sview === "list" ? SETTINGS[state.smenu].label : "Settings" }), body, settingsFoot());
    } else els[id].panel.replaceChildren(head(b), body, foot(id));
    els[id].panel.prepend(h("div", { class: "tex", "aria-hidden": "true" }));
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
    const m = { market: ["#ffa21f", "#e0520a"], games: ["#6ee83a", "#1d9a25"], search: ["#3aa8ff", "#1450d6"], settings: ["#b87aff", "#5a1fe0"] }[state.blade] || ["#74d648", "#246e16"];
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
      const r = HRYBlades.inner(W, H, { id: "bl" + i, rank, sagScale: rank === 2 ? 0.9 : 1, tint: tintOf(), tint2: tintOf(2), tintAmt: 2.4, active: isAct });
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
    if (id === "search" && changed) state.mview = "home";
    if (id === "settings" && changed) state.sview = "home";
    if (id === "market" && changed) state.lview = "home";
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
  preloadAssets();
  fetch("games.json?v=4", { cache: "no-cache" })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((d) => {
      state.games = Array.isArray(d.games) ? d.games : [];
      state.sel = state.games[0] ? state.games[0].id : null;
      refresh();
    })
    .catch(() => { state.error = true; refresh(); });
  fetch("media.json?v=1", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => { if (d && Array.isArray(d.items)) { state.media = d; refresh(); } })
    .catch(() => {});
  fetch("achievements.json?v=1", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => { if (d && Array.isArray(d.games)) { state.ach = d.games; refresh(); } })
    .catch(() => {});
})();
