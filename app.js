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
    if (db && uid) {
      try {
        await db.collection("users").doc(uid).set({
          saves: state.saves,
          downloaded: state.downloaded,
          avatar: state.avatar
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
      const lib = poolForBlade("games");
      const profile = h("div", { class: "profile" },
        renderAvatarOrb(),
        h("div", { class: "pi" },
          h("input", {
            class: "name-input", type: "text", maxlength: "24", value: state.user,
            "aria-label": "Player name"
          }),
          h("span", {}, `${lib.length} in library · ${uid ? "Cloud synced" : "Local profile"}`)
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
        h("div", { class: "sec-box" }, "Display & Touch Controls"),
        toggle("Enable touch screen overlay for all games", "Only shows keys configured per game (like TAB for FNaF World)", "touchAll"),
        toggle("Menu sounds", "Small clicks when you move around", "sound"),
        toggle("Reduce motion", "Turn off sliding and background movement", "reduce"));
    }

    els[id].panel.replaceChildren(head(b), body, foot(id));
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
    const m = { market: ["#ff9933", "#b8330c"], games: ["#74d648", "#246e16"], search: ["#56b6f7", "#154f96"], settings: ["#a7b0ba", "#434c56"] }[state.blade] || ["#74d648", "#246e16"];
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

  function applyPrefs() { document.body.classList.toggle("reduce", !!state.reduce); }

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
})();
