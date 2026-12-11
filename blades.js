/* HRYBlades: draws the curved chrome blades as SVG. Geometry and shading were measured from a reference
   capture of the original dashboard (edge curves, roll-off falloff, tab plate outline) and redrawn as vectors.

   Local coords per blade: x=0 is the blade box's left, x=R the box's right (widest point of the bowed right edge),
   y runs 0..H. Left-side blades bow like ")". The caller mirrors right-side blades with scaleX(-1). */
(function () {
  "use strict";

  const CENTER = 0.484;     // where the bow is widest (fraction of height)
  const SAG_K = 2.53;       // bow depth = SAG_K * R * (t - CENTER)^2
  const EDGE_DARK = 62;     // darkest point of the roll-off
  const ROLL = 30;          // roll-off distance (px at R=66)
  const STRIP = 1.5;        // shading strip width (px at R=66)
  const S0 = 0.626, S1 = 0.766;   // where the tab plate's lower S-curve starts / ends (fraction of H)

  // Body (outside the plate) brightness down the blade, by rank: 0 = outermost .. 2 = next to the active blade.
  const BODY = [
    [[0, 184], [0.115, 185], [0.51, 182], [0.74, 167], [0.93, 175], [1, 176]],
    [[0, 212], [0.2, 211], [0.5, 209], [0.75, 207], [0.85, 203], [1, 199]],
    [[0, 224], [0.2, 223], [0.5, 219], [0.75, 217], [0.85, 215], [1, 212]],
  ];
  // Tab plate brightness (starts at the plate top).
  const PLATE = [
    null,
    [[0.209, 168], [0.258, 177], [0.308, 189], [0.358, 202], [0.447, 203], [0.497, 197], [0.6, 193], [0.646, 187], [0.7, 186], [0.8, 186]],
    [[0.209, 182], [0.258, 191], [0.308, 204], [0.388, 218], [0.447, 212], [0.517, 207], [0.6, 202], [0.667, 194], [0.8, 192]],
  ];
  const TOP = [0.209, 0.209, 0.203];   // plate top (fraction of H) by rank; the active tab sits higher (ACTIVE_TOP)
  const ACTIVE_TOP = 0.167;

  const f = (n) => Math.round(n * 100) / 100;
  const smooth = (s) => { s = Math.max(0, Math.min(1, s)); return s * s * (3 - 2 * s); };
  const sag = (R, t, k) => (k || SAG_K) * R * (t - CENTER) * (t - CENTER);
  const edgeX = (R, H, y, k) => R - sag(R, y / H, k);

  function interp(tbl, t) {
    if (t <= tbl[0][0]) return tbl[0][1];
    for (let i = 1; i < tbl.length; i++) {
      if (t <= tbl[i][0]) { const a = tbl[i - 1], b = tbl[i]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); }
    }
    return tbl[tbl.length - 1][1];
  }

  function vgrad(id, H, tbl, t0, t1) {
    let stops = "";
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const t = t0 + (t1 - t0) * i / n, g = Math.round(interp(tbl, t));
      stops += `<stop offset="${f(t)}" stop-color="rgb(${g},${g},${g})"/>`;
    }
    return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}">${stops}</linearGradient>`;
  }

  // polygon between curve offsets d0 < d1 (px to the LEFT of the right edge)
  function band(R, H, d0, d1, n, k, yA, yB) {
    yA = yA == null ? 0 : yA; yB = yB == null ? H : yB;
    let top = "", bot = "";
    for (let i = 0; i <= n; i++) { const y = yA + (yB - yA) * i / n; top += (i ? "L" : "M") + f(edgeX(R, H, y, k) - d0) + " " + f(y); }
    for (let i = n; i >= 0; i--) { const y = yA + (yB - yA) * i / n; bot += "L" + f(edgeX(R, H, y, k) - d1) + " " + f(y); }
    return top + bot + "Z";
  }

  /* o: { id, rank 0..2, pitch (px between previous edge and this edge, default R), sagScale,
          plate (bool), active (bool: the selected blade; the tab plate is left open so the panel shows through) } */
  function inner(R, H, o) {
    o = o || {};
    const id = o.id || "b0", rank = Math.max(0, Math.min(2, o.rank == null ? 0 : o.rank));
    const K = SAG_K * (o.sagScale || 1), sc = R / 66, pitch = o.pitch || (R * 0.72);
    const active = !!o.active, hasPlate = o.plate !== false && (rank > 0 || active);
    const E = (y) => edgeX(R, H, y, K);
    const NS = Math.max(60, Math.round(H / 12));
    const left = -R * 1.6;
    let defs = "", out = "";

    // ----- geometry of the plate outline -----
    const ridge = 7 * sc, neck = (active ? 0 : 11) * sc;
    const yTop = H * (active ? ACTIVE_TOP : TOP[rank]);
    const rn = 9 * sc, rc = 8 * sc;
    const xo = (y) => {
      const raw = E(y) - pitch + ridge + Math.max(0, pitch - neck - ridge) * smooth((y / H - S0) / (S1 - S0));
      return Math.max(2 * sc, Math.min(E(y) - neck - 2 * sc, raw));
    };
    function outlineD() {
      let d = `M${f(E(0) - neck)} 0`;
      const yn = yTop - rn, nn = Math.max(6, Math.round(yn / H * NS));
      for (let i = 1; i <= nn; i++) { const y = yn * i / nn; d += `L${f(E(y) - neck)} ${f(y)}`; }
      const xn = E(yn) - neck;
      d += `A${f(rn)} ${f(rn)} 0 0 1 ${f(xn - rn)} ${f(yTop)}`;
      d += `L${f(xo(yTop) + rc)} ${f(yTop)}`;
      d += `A${f(rc)} ${f(rc)} 0 0 0 ${f(xo(yTop + rc))} ${f(yTop + rc)}`;
      const yS = H * S1, nm = Math.max(10, Math.round((yS - yTop - rc) / H * NS));
      for (let i = 1; i <= nm; i++) { const y = yTop + rc + (yS - yTop - rc) * i / nm; d += `L${f(xo(y))} ${f(y)}`; }
      const nl = Math.max(4, Math.round((H - yS) / H * NS));
      for (let i = 1; i <= nl; i++) { const y = yS + (H - yS) * i / nl; d += `L${f(E(y) - neck)} ${f(y)}`; }
      return d;
    }
    const O = outlineD();

    // ----- silver body -----
    defs += vgrad(`${id}-bd`, H, BODY[rank], 0, 1);
    if (!active) {
      let base = `M${f(left)} 0`;
      for (let i = 0; i <= NS; i++) { const y = H * i / NS; base += `L${f(E(y))} ${f(y)}`; }
      base += `L${f(left)} ${f(H)}Z`;
      out += `<path d="${base}" fill="url(#${id}-bd)"/>`;
    } else {
      out += `<path d="M${f(left)} 0L${f(E(0) - neck)} 0${O.replace(/^M[^L]*/, "")}L${f(left)} ${f(H)}Z" fill="url(#${id}-bd)"/>`;
    }

    // ----- tab plate (inactive blades): darker panel inside the outline, up to the edge -----
    if (hasPlate && !active) {
      defs += vgrad(`${id}-pt`, H, PLATE[Math.max(1, rank)], 0, 1);
      let poly = O + `L${f(E(H))} ${f(H)}`;
      for (let i = NS; i >= 0; i--) { const y = H * i / NS; poly += `L${f(E(y))} ${f(y)}`; }
      poly += "Z";
      out += `<path d="${poly}" fill="url(#${id}-pt)"/>`;
    }

    // ----- active blade: open plate filled with the screen colour (same ramp as the panel) + gloss -----
    if (active) {
      const c1 = o.tint || "#74d648", c2 = o.tint2 || "#246e16";
      defs += `<linearGradient id="${id}-ac" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>` +
        `<linearGradient id="${id}-gl" gradientUnits="userSpaceOnUse" x1="0" y1="${f(yTop)}" x2="0" y2="${f(H * S1)}"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".18" stop-color="#fff" stop-opacity=".1"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
        `<radialGradient id="${id}-bb" gradientUnits="userSpaceOnUse" cx="${f(R * 0.42)}" cy="${f(H * 0.64)}" r="${f(R * 0.75)}" gradientTransform="translate(${f(R * 0.42)} ${f(H * 0.64)}) scale(1 1.9) translate(${f(-R * 0.42)} ${f(-H * 0.64)})"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`;
      let poly = O + `L${f(E(H) + 8 * sc)} ${f(H)}`;
      for (let i = NS; i >= 0; i--) { const y = H * i / NS; poly += `L${f(E(y) + 8 * sc)} ${f(y)}`; }
      poly += "Z";
      out += `<clipPath id="${id}-cp"><path d="${poly}"/></clipPath><g clip-path="url(#${id}-cp)">` +
        `<rect x="${f(left)}" y="0" width="${f(R * 3)}" height="${H}" fill="url(#${id}-ac)"/>` +
        `<rect x="${f(left)}" y="${f(yTop)}" width="${f(R * 3)}" height="${f(H * S1 - yTop)}" fill="url(#${id}-gl)"/>` +
        `<rect x="${f(left)}" y="${f(H * 0.5)}" width="${f(R * 3)}" height="${f(H * 0.3)}" fill="url(#${id}-bb)"/></g>`;
    }

    // ----- roll-off shading at the right edge (inactive blades only; the active blade is lit) -----
    const rollAmp = active ? 0.27 : 1;
    const nStrips = Math.ceil(ROLL * sc / (STRIP * sc)) + 1;
    for (let k = 0; k < nStrips; k++) {
      const d0 = k * STRIP * sc, d1 = d0 + STRIP * sc, dm = (d0 + d1) / 2 / sc;
      if (active) continue;
      let a, col = "#000";
      if (dm < 3) { if (active) continue; a = 1; col = `rgb(${EDGE_DARK},${EDGE_DARK},${EDGE_DARK})`; }
      else { const t = Math.min(1, (dm - 3) / 30), r = 1 - (1 - t) * (1 - t); a = (1 - EDGE_DARK / 190) * (1 - r) * rollAmp; }
      if (a < 0.004) continue;
      if (active) {
        out += `<path d="${band(R, H, d0, d1, 24, K, 0, yTop - rn)}" fill="${col}" fill-opacity="${f(a)}"/>`;
        out += `<path d="${band(R, H, d0, d1, 24, K, H * S1, H)}" fill="${col}" fill-opacity="${f(a)}"/>`;
      } else {
        out += `<path d="${band(R, H, d0 - 0.2, d1, NS, K)}" fill="${col}" fill-opacity="${f(a)}"/>`;
      }
    }

    // ----- plate outline line -----
    if (hasPlate) {
      out += `<path d="${O}" fill="none" stroke="${active ? (o.tint2 || "#246e16") : "rgb(96,98,102)"}" stroke-opacity="${active ? 0.9 : 0.9}" stroke-width="${f(1.7 * sc)}" stroke-linejoin="round"/>`;
    }

    // ----- cooler/greener reflection toward the bottom -----
    const tint = o.tint || "rgb(150,255,150)", ta = o.tintAmt == null ? 1 : o.tintAmt;
    defs += `<linearGradient id="${id}-tn" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}">` +
      `<stop offset="0.5" stop-color="${tint}" stop-opacity="0"/>` +
      `<stop offset="0.75" stop-color="${tint}" stop-opacity="${f(0.06 * ta)}"/>` +
      `<stop offset="0.95" stop-color="${tint}" stop-opacity="${f(0.14 * ta)}"/></linearGradient>`;
    out += `<path d="${band(R, H, 0, R * 2.6, NS, K)}" fill="url(#${id}-tn)"/>`;
    if (rank === 2 && !active) {   // subtle coloured light spilling from the active panel onto the neighbouring blade's edge
      for (let k = 0; k < 8; k++) {
        const d0 = (3 + k * 1.8) * sc;
        out += `<path d="${band(R, H, d0, d0 + 1.8 * sc, NS, K)}" fill="${tint}" fill-opacity="${f(0.16 * ta * (1 - k / 8) * (1 - k / 8))}"/>`;
      }
    }

    return { defs, body: out, edgeX: E, outline: O, yTop, xo };
  }

  window.HRYBlades = { inner, edgeX, sag, interp };
})();
