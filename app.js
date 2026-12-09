(() => {
  "use strict";
  if (window.__HRY_BOOTED__) return;
  window.__HRY_BOOTED__ = true;

  const BLADES = [
    { id: "about",    label: "about",    title: "About",    dot: "#f6ad3e", icon: "info" },
    { id: "search",   label: "search",   title: "Search",   dot: "#4aa9ee", icon: "search" },
    { id: "games",    label: "games",    title: "Games",    dot: "#66c944", icon: "gamepad" },
    { id: "settings", label: "settings", title: "Settings", dot: "#aab2bb", icon: "gear" },
  ];

  // Simple line icons (24x24). Game icons can be picked by name or image URL/path in games.json.
  const ICONS = {
    gamepad: '<path d="M7 6h10a4 4 0 0 1 4 4v3.5a3.5 3.5 0 0 1-6 2.5l-1-1.2h-4L9 16a3.5 3.5 0 0 1-6-2.5V10a4 4 0 0 1 4-4z"/><path d="M7.5 10.5h4M9.5 8.5v4"/><circle cx="15.5" cy="10" r=".8"/><circle cx="17.5" cy="12" r=".8"/>',
    search:  '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
    gear:    '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.6"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
    info:    '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.6" r=".7"/>',
    play:    '<path fill="currentColor" d="M8 5v14l11-7z"/>',
    star:    '<path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.6l6.1-.8z"/>',
    starfill:'<path fill="currentColor" d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.6l6.1-.8z"/>',
    user:    '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    clock:   '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    grid:    '<rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2"/>',
    shield:  '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M12 8v8M8.5 11.5h7"/>',
    ghost:   '<path d="M5 20V10a7 7 0 0 1 14 0v10l-2.3-2-2.4 2-2.3-2-2.3 2-2.4-2z"/><circle cx="9.5" cy="10" r="1"/><circle cx="14.5" cy="10" r="1"/>',
    puzzle:  '<path d="M10 4a2 2 0 1 1 4 0v2h4v4h-2a2 2 0 1 0 0 4h2v4h-4v-2a2 2 0 1 0-4 0v2H6v-4h2a2 2 0 1 0 0-4H6V6h4z"/>',
    speaker: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
    pulse:   '<path d="M3 12h5l2-6 4 12 2-6h5"/>',
    globe:   '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    heart:   '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  };
  const TAG_ICON = { rpg: "shield", arcade: "gamepad", puzzle: "puzzle", horror: "ghost" };

  const USERNAME_KEY = "username";
  const DEFAULT_USERNAME = "Player";

  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };

  function getUsername() {
    const saved = store.get(USERNAME_KEY, DEFAULT_USERNAME);
    return typeof saved === "string" && saved.trim() ? saved.trim() : DEFAULT_USERNAME;
  }

  function setUsername(next) {
    const clean = String(next || "").trim().slice(0, 24) || DEFAULT_USERNAME;
    store.set(USERNAME_KEY, clean);
    return clean;
  }

  // Expose username helper globally so future modules (like chat) can read it cleanly
  window.HRYUser = { getUsername, setUsername };

  const state = {
    blade: "games",
    games: [],
    sel: null,
    query: "",
    filter: "all",
    error: false,
    sound: store.get("sound", false),
    reduce: store.get("reduce", false),
    fav: store.get("fav", []),
    played: store.get("played", {}),
  };

  // ---------- helpers ----------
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

  const fallbackIconName = (g) => (g.icon && ICONS[g.icon]) ? g.icon : (TAG_ICON[(g.tag || "").toLowerCase()] || "gamepad");

  function renderGameThumb(g) {
    const wrap = h("span", { class: "thumb" });
    if (isImageSrc(g.icon)) {
      const img = h("img", { src: g.icon, alt: "" });
      img.addEventListener("error", () => wrap.replaceChildren(icon(fallbackIconName(g))));
      wrap.append(img);
    } else {
      wrap.append(icon(fallbackIconName(g)));
    }
    return wrap;
  }

  function renderGameCover(g) {
    const wrap = h("div", { class: "cover" });
    const bannerSrc = g.banner || g.cover;
    if (isImageSrc(bannerSrc)) {
      const img = h("img", { src: bannerSrc, alt: "" });
      img.addEventListener("error", () => wrap.replaceChildren(icon(fallbackIconName(g))));
      wrap.append(img);
    } else {
      wrap.append(icon(fallbackIconName(g)));
    }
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

  function toggleFav(id) {
    state.fav = isFav(id) ? state.fav.filter((x) => x !== id) : [...state.fav, id];
    store.set("fav", state.fav);
    tick(isFav(id) ? 820 : 480, 0.07);
    refresh();
  }
  function markPlayed(id) { state.played[id] = Date.now(); store.set("played", state.played); }

  // ---------- skeleton ----------
  const root = document.getElementById("blades");
  const dash = document.getElementById("dash");
  root.replaceChildren();
  const els = {};

  BLADES.forEach((b) => {
    const blade = h("section", { class: "blade", "data-id": b.id });
    const tab = h("button", { class: "tab", type: "button", "aria-label": b.title, style: `--dot:${b.dot}` },
      h("span", { class: "ico" }, icon(b.icon)),
      h("span", { class: "lbl" }, h("span", {}, b.label)));
    tab.addEventListener("click", () => go(b.id));
    const panel = h("div", { class: "panel" });
    blade.append(tab, panel);
    root.append(blade);
    els[b.id] = { blade, tab, panel };
  });

  // ---------- views ----------
  function badge(letter) { return h("span", { class: `bb ${letter.toLowerCase()}`, "aria-hidden": "true" }, letter); }

  function hint(letter, text, onClick, extra) {
    const b = h("button", { class: "hint", type: "button", ...(extra || {}) }, badge(letter), text);
    b.addEventListener("click", onClick);
    return b;
  }

  function visibleGames() {
    const q = state.query.trim().toLowerCase();
    return q ? state.games.filter((g) => (g.title + " " + (g.tag || "")).toLowerCase().includes(q)) : state.games;
  }

  function listFor() {
    if (state.filter === "fav") return state.games.filter((g) => isFav(g.id));
    if (state.filter === "recent") return state.games.filter((g) => state.played[g.id]).sort((a, b) => state.played[b.id] - state.played[a.id]);
    return state.games;
  }

  function currentGame(list) { return list.find((g) => g.id === state.sel) || list[0] || null; }

  function gamesView(list, emptyMsg) {
    if (state.error) {
      return h("p", { class: "err" }, icon("info"), "Couldn't load games.json. If you opened index.html straight from a folder, run it through a web server (or publish it on GitHub Pages).");
    }
    if (!list.length) return h("p", { class: "empty" }, icon("info"), emptyMsg || "No games yet. Add one in games.json.");

    const cur = currentGame(list);
    const listEl = h("div", { class: "list", role: "listbox", "aria-label": "Games" });
    list.forEach((g) => {
      const row = h("button", { class: "row" + (g === cur ? " sel" : ""), type: "button", role: "option", "aria-selected": String(g === cur) },
        renderGameThumb(g),
        h("span", { class: "nm" }, g.title),
        isFav(g.id) ? icon("starfill", "fv") : null,
        g.tag ? h("span", { class: "tg" }, g.tag) : null);
      row.addEventListener("click", () => { state.sel = g.id; tick(520, 0.05); refresh(); });
      listEl.append(row);
    });

    const cover = renderGameCover(cur);

    const chips = h("div", { class: "chips" });
    if (cur.tag) chips.append(h("span", { class: "chip" }, icon(fallbackIconName(cur)), cur.tag));
    if (cur.players) chips.append(h("span", { class: "chip" }, icon("user"), cur.players));
    chips.append(h("span", { class: "chip" }, icon("globe"), "Plays in browser"));

    const actions = h("div", { class: "actions" });
    if (cur.url) {
      const play = h("a", { class: "btn", href: cur.url, target: "_blank", rel: "noopener noreferrer", id: "play" }, icon("play"), "Play");
      play.addEventListener("click", () => { tick(780, 0.09); markPlayed(cur.id); });
      actions.append(play);
    } else {
      actions.append(h("span", { class: "btn off", id: "play", "aria-disabled": "true" }, icon("play"), "Play link not set yet"));
    }
    const fav = h("button", { class: "btn sq", type: "button", "aria-pressed": String(isFav(cur.id)), "aria-label": isFav(cur.id) ? "Remove from favorites" : "Add to favorites" }, icon(isFav(cur.id) ? "starfill" : "star"));
    fav.addEventListener("click", () => toggleFav(cur.id));
    actions.append(fav);

    const detail = h("aside", { class: "detail" },
      cover,
      h("h2", {}, cur.title),
      cur.by ? h("p", { class: "by" }, cur.by) : null,
      chips,
      cur.description ? h("p", { class: "desc" }, cur.description) : null,
      actions,
      state.played[cur.id] ? h("p", { class: "note" }, icon("clock"), "Last played " + new Date(state.played[cur.id]).toLocaleDateString()) : null,
      cur.url ? null : h("p", { class: "note" }, icon("info"), "Add this game's URL in games.json."));

    return h("div", { class: "games" }, listEl, detail);
  }

  function head(b) {
    return h("div", { class: "head" }, h("span", { class: "hi" }, icon(b.icon), b.title), h("span", { class: "clock" }, clockText()));
  }

  function foot(id) {
    const left = h("div", { class: "grp" });
    const right = h("div", { class: "grp" });
    if (id === "games") left.append(hint("Y", "Search", () => go("search")));
    if (id !== "games") right.append(hint("B", "Back", () => go("games")));
    right.append(hint("A", "Select", playSelected));
    return h("div", { class: "foot" }, left, right);
  }

  function toggle(label, sub, key, ic) {
    const sw = h("button", { class: "sw", type: "button", role: "switch", "aria-checked": String(state[key]), "aria-label": label });
    sw.addEventListener("click", () => {
      state[key] = !state[key];
      store.set(key, state[key]);
      sw.setAttribute("aria-checked", String(state[key]));
      applyPrefs();
      tick(700, 0.08);
    });
    return h("div", { class: "opt" },
      h("span", { class: "ico", style: "--dot:#8d98a4" }, icon(ic)),
      h("div", { class: "tx" }, label, sub ? h("small", {}, sub) : null),
      sw);
  }

  function fact(ic, text, sub) {
    return h("div", { class: "fact" }, h("span", { class: "ico", style: "--dot:#e7922a" }, icon(ic)), h("div", {}, text, sub ? h("small", {}, sub) : null));
  }

  function build(id) {
    const b = BLADES.find((x) => x.id === id);
    let body;
    if (id === "games") {
      const n = state.games.length, f = state.fav.filter((x) => state.games.some((g) => g.id === x)).length;
      const nameInput = h("input", {
        class: "name-input",
        type: "text",
        maxlength: "24",
        "aria-label": "Username",
        value: getUsername(),
      });
      const commitName = () => {
        const updated = setUsername(nameInput.value);
        nameInput.value = updated;
        tick(620, 0.06);
      };
      nameInput.addEventListener("change", commitName);
      nameInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          nameInput.blur();
        }
      });

      const profile = h("div", { class: "profile" },
        h("div", { class: "orb" }),
        h("div", { class: "pi" },
          h("div", { class: "name-row" }, nameInput),
          h("span", {}, `${n} game${n === 1 ? "" : "s"} · ${f} favorite${f === 1 ? "" : "s"} · Click name to edit`)
        )
      );
      const filters = h("div", { class: "filters", role: "tablist" },
        ...[["all", "All games", "grid"], ["recent", "Recently played", "clock"], ["fav", "Favorites", "star"]].map(([k, t, ic]) => {
          const p = h("button", { class: "pill" + (state.filter === k ? " on" : ""), type: "button", role: "tab", "aria-selected": String(state.filter === k) }, icon(ic), t);
          p.addEventListener("click", () => { state.filter = k; tick(560, 0.05); refresh(); });
          return p;
        }));
      const empty = state.filter === "recent" ? "Nothing played yet. Hit Play on a game and it will show up here." : state.filter === "fav" ? "No favorites yet. Tap the star on a game." : null;
      body = h("div", { class: "body" }, profile, filters, gamesView(listFor(), empty));
    } else if (id === "search") {
      const input = h("input", { class: "search", type: "search", placeholder: "Search games", "aria-label": "Search games", autocomplete: "off", value: state.query });
      const host = h("div", {}, gamesView(visibleGames(), "No games match that search."));
      input.addEventListener("input", () => { state.query = input.value; host.replaceChildren(gamesView(visibleGames(), "No games match that search.")); });
      body = h("div", { class: "body" }, input, host);
    } else if (id === "settings") {
      body = h("div", { class: "body" },
        toggle("Menu sounds", "Small clicks when you move around", "sound", "speaker"),
        toggle("Reduce motion", "Turn off sliding and background movement", "reduce", "pulse"));
    } else {
      body = h("div", { class: "body about" },
        h("div", { class: "hero" }, h("div", { class: "orb" }), h("div", {}, h("strong", {}, "HRY Games"), h("span", {}, "Pick a game and play it in your browser."))),
        h("div", { class: "facts" },
          fact("user", "Made by hry433"),
          fact("gamepad", "FNaF World by Scott Cawthon", "HTML5 port by irv77, used with his permission"),
          fact("info", "Fan-made", "Not affiliated with or endorsed by Microsoft, Xbox, or Scott Cawthon. The look is an homage to the 2005 console dashboard, redrawn in CSS.")));
    }
    els[id].panel.replaceChildren(h("div", { class: "wm" }, icon(b.icon)), head(b), body, foot(id));
  }

  function refresh() {
    const panel = els[state.blade].panel;
    const old = panel.querySelector(".body");
    const top = old ? old.scrollTop : 0;
    const keepQuery = state.blade === "search" && document.activeElement && document.activeElement.classList.contains("search");
    build(state.blade);
    const nb = panel.querySelector(".body");
    if (nb) nb.scrollTop = top;
    if (keepQuery) { const i = panel.querySelector(".search"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
  }

  // ---------- navigation ----------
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
      // rails nearest the screen edge sit on top of their neighbours
      blade.style.zIndex = i < idx ? String(20 - i) : i > idx ? String(10 + i) : "1";
    });
    dash.dataset.blade = id;
    build(id);
    if (changed) tick(440, 0.08);
    if (id === "search" && window.matchMedia("(hover: hover)").matches) {
      const i = els.search.panel.querySelector(".search"); if (i) i.focus();
    }
  }

  function step(dir) {
    const i = BLADES.findIndex((b) => b.id === state.blade);
    const n = Math.max(0, Math.min(BLADES.length - 1, i + dir));
    if (n !== i) go(BLADES[n].id);
  }

  function playSelected() {
    const a = document.getElementById("play");
    if (a && a.tagName === "A") a.click();
  }

  function moveSel(dir) {
    const list = state.blade === "search" ? visibleGames() : listFor();
    if (!list.length) return;
    const cur = currentGame(list);
    const i = Math.max(0, Math.min(list.length - 1, list.indexOf(cur) + dir));
    state.sel = list[i].id;
    tick(520, 0.05);
    refresh();
  }

  function applyPrefs() { document.body.classList.toggle("reduce", !!state.reduce); }

  // ---------- input: keyboard + swipe ----------
  addEventListener("keydown", (e) => {
    if (e.target.matches && e.target.matches("input, textarea")) { if (e.key === "Escape") e.target.blur(); return; }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "ArrowRight") { step(1); e.preventDefault(); }
    else if (e.key === "ArrowLeft") { step(-1); e.preventDefault(); }
    else if (e.key === "ArrowDown" && (state.blade === "games" || state.blade === "search")) { moveSel(1); e.preventDefault(); }
    else if (e.key === "ArrowUp" && (state.blade === "games" || state.blade === "search")) { moveSel(-1); e.preventDefault(); }
    else if (e.key === "Enter" && !(e.target.matches && e.target.matches("button, a"))) playSelected();
    else if (e.key === "Escape" || e.key === "Backspace") { if (state.blade !== "games") go("games"); }
  });

  let sx = 0, sy = 0, st = 0;
  root.addEventListener("touchstart", (e) => { const t = e.changedTouches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); }, { passive: true });
  root.addEventListener("touchend", (e) => {
    if (e.target.closest && e.target.closest("input, textarea")) return;
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6 && Date.now() - st < 700) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  setInterval(() => { document.querySelectorAll(".clock").forEach((c) => (c.textContent = clockText())); }, 20000);

  // ---------- start ----------
  applyPrefs();
  go("games");
  fetch("games.json?v=2", { cache: "no-cache" })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((d) => { state.games = Array.isArray(d.games) ? d.games : []; state.sel = state.games[0] ? state.games[0].id : null; refresh(); })
    .catch(() => { state.error = true; refresh(); });
})();
