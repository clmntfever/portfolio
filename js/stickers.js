(function() {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  var mqDesktop = window.matchMedia("(min-width: 1080px)");
  var mqTablet = window.matchMedia("(min-width: 640px)");
  var hero = document.querySelector(".hero");
  var els = hero ? Array.prototype.slice.call(hero.querySelectorAll(".sticker")) : [];
  if (!hero || !els.length) return;

  /* ------------------------------------------------------------------
     LAYOUT CONFIG (v2.3)
     The resting position of every sticker is computed here, from the
     real size of the hero, the title, the lead and the header. Same
     screen size = same result, every time (no Math.random in layout).
     All values are in CSS px.
     ------------------------------------------------------------------ */
  var LAYOUT = {
    gapSticker: 12,   // minimum space between two stickers
    gapText: 16,      // minimum space between a sticker and a text line
    gapRow: 2,        // minimum vertical space between two rows of stickers (phone rows)
    gapHeader: 14,    // minimum space between a sticker and the header bar
    edge: 12,         // minimum space between a sticker and the hero edge
    cell: 10,         // search grid step (smaller = finer, slower)
    rounds: 3,        // how many times each sticker is re-placed to even things out
    weightText: 0,    // 0 = the text and header never push stickers away on their own, only the minimum gaps above do (this lets stickers fill the bands next to the title)
    centerBias: 0.12, // small pull toward the middle of a free band, so a sticker does not hug the text
    weightEdge: 1.0,  // how much the space to the edge counts when spreading
    // Stickers that run off the edge, as in the Figma (1280 desktop, mobile).
    // letter: the sticker class (sticker--g ...); side: l or r; share: part of
    // the sticker that is outside the screen (0.24 = 24%).
    // Tablet has none in the Figma, so every tablet sticker stays whole.
    bleed: {
      desktop: { g: ["r", 0.08], r: ["r", 0.28], c: ["l", 0.22], o: ["l", 0.19] },
      tablet: {},
      mobile: { g: ["r", 0.24] }
    }
  };

  /* ------------------------------------------------------------------
     MOTION CONFIG (unchanged from v2.1 except the walls, see wall())
     ------------------------------------------------------------------ */
  var FLEE_SPEED = 26;
  var FLEE_TAU = 2.6;
  var FLEE_DIST = 100;
  var WALL = 70;
  var GAP = 9;
  var SOFT = 14;
  var BLOCK_GAP = 10;
  var WALL_EDGE = 4;      // how close a moving sticker may get to the hero edge
  var SEED = 20261216;    // drift and wobble use a fixed seed: same start every load

  var seed = SEED;
  var rand = function(a, b) {
    seed = seed + 1831565813 | 0;
    var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return a + ((t ^ t >>> 14) >>> 0) / 4294967296 * (b - a);
  };
  var S = els.map(function(el) {
    var m = /sticker--([a-z])\b/.exec(el.className);
    return {
      el: el,
      key: m ? m[1] : "",
      on: false,
      w: 0, h: 0, bw: 0, bh: 0,
      hx: 0, hy: 0, x: 0, y: 0,
      vx: 0, vy: 0, tvx: 0, tvy: 0,
      next: 0, engaged: false,
      fx: 0, fy: 0, sx: 0, sy: 0, st: 0,
      lx: 0, rx: 0, ty: 0, by: 0,
      head: rand(0, 6.2832),
      rp: rand(0, 6.28),
      rf: rand(.07, .13),
      ra: rand(1.6, 2.6)
    };
  });
  var pairs = [];
  var cursor = null;
  var OB = [];       // rectangles stickers must not enter: text lines + header
  var HW = 0, HH = 0;
  var lastSig = "";
  var running = false;

  /* ---------------------------- layout ----------------------------- */
  function px(v) { return parseFloat(v) || 0; }

  function textRows(hr) {
    var rows = [];
    [hero.querySelector(".hero__title"), hero.querySelector(".hero__lead")].forEach(function(root) {
      if (!root) return;
      var lh = px(getComputedStyle(root).lineHeight) || 0;
      var frags = [];
      var rg = document.createRange();
      var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      while (tw.nextNode()) {
        if (!tw.currentNode.nodeValue.trim()) continue;
        rg.selectNodeContents(tw.currentNode);
        Array.prototype.forEach.call(rg.getClientRects(), function(q) {
          if (q.width < 1) return;
          var cy = (q.top + q.bottom) / 2, hh = lh || q.height;
          frags.push({ l: q.left - hr.left, r: q.right - hr.left, t: cy - hh / 2 - hr.top, b: cy + hh / 2 - hr.top });
        });
      }
      Array.prototype.forEach.call(root.querySelectorAll("img"), function(im) {
        var q = im.getBoundingClientRect();
        if (q.width > 0) frags.push({ l: q.left - hr.left, r: q.right - hr.left, t: q.top - hr.top, b: q.bottom - hr.top });
      });
      frags.sort(function(a, b) { return a.t - b.t; });
      var cur = null;
      frags.forEach(function(f) {
        if (cur && f.t < cur.t + (cur.b - cur.t) * .6) {
          cur.l = Math.min(cur.l, f.l);
          cur.r = Math.max(cur.r, f.r);
          cur.b = Math.max(cur.b, f.b);
          cur.t = Math.min(cur.t, f.t);
        } else {
          cur = { l: f.l, r: f.r, t: f.t, b: f.b };
          rows.push(cur);
        }
      });
    });
    return rows;
  }

  // space between two rectangles on the axis where they are the most apart
  function cheb(a, b) {
    return Math.max(a.l - b.r, b.l - a.r, a.t - b.b, b.t - a.b);
  }
  // straight-line distance between two rectangles (negative if they overlap)
  function dist(a, b) {
    var gx = Math.max(a.l - b.r, b.l - a.r), gy = Math.max(a.t - b.b, b.t - a.b);
    if (gx < 0 && gy < 0) return Math.max(gx, gy);
    return Math.hypot(Math.max(gx, 0), Math.max(gy, 0));
  }

  function bleedTable() {
    if (mqDesktop.matches) return LAYOUT.bleed.desktop;
    if (mqTablet.matches) return LAYOUT.bleed.tablet;
    return LAYOUT.bleed.mobile;
  }

  function computeLayout(list, W, H, rows, header) {
    var L = LAYOUT, table = bleedTable();
    var texts = rows.map(function(r) { return r; });
    var all = texts.concat(header ? [header] : []);
    var gapFor = function(o) { return o === header ? L.gapHeader : L.gapText; };
    list.forEach(function(s) {
      var b = table[s.key];
      s.bSide = b ? b[0] : "";
      s.bShare = b ? b[1] : 0;
    });
    // pinned (bleeding) stickers first, then big to small, then page order
    var order = list.slice().sort(function(a, b) {
      var pa = a.bSide ? 1 : 0, pb = b.bSide ? 1 : 0;
      if (pa !== pb) return pb - pa;
      var d = b.w * b.h - a.w * a.h;
      return d || list.indexOf(a) - list.indexOf(b);
    });
    var placed = [];

    // Score of one candidate spot = the smallest of: space to the nearest sticker,
    // space to the text/header (weighted) and space to the edge (weighted).
    // Returns -1e9 when a minimum spacing is broken. "thr" is the best score so far:
    // as soon as a candidate cannot beat it we stop checking (keeps it fast).
    function evaluate(s, cx, cy, gS, gT, thr) {
      var l = cx - s.w / 2, r = cx + s.w / 2, t = cy - s.h / 2, b = cy + s.h / 2;
      var e = 1e9, i, o, gx, gy, ch, g, best;
      if (s.bSide !== "l") e = Math.min(e, l);
      if (s.bSide !== "r") e = Math.min(e, W - r);
      e = Math.min(e, t, H - b);
      best = e * L.weightEdge;
      var bonus = L.centerBias * 60;
      if (best + bonus <= thr) return best;
      var tmin = 60;
      for (i = 0; i < all.length; i++) {
        o = all[i];
        gx = Math.max(l - o.r, o.l - r);
        gy = Math.max(t - o.b, o.t - b);
        ch = Math.max(gx, gy);
        if (ch < (o === header ? Math.min(L.gapHeader, gT) : gT)) return -1e9;
        g = gx < 0 && gy < 0 ? ch : Math.hypot(gx > 0 ? gx : 0, gy > 0 ? gy : 0);
        if (g < tmin) tmin = g;
        if (L.weightText > 0) { g *= L.weightText; if (g < best) { best = g; if (best + bonus <= thr) return best; } }
      }
      for (i = 0; i < placed.length; i++) {
        o = placed[i].r;
        if (placed[i].s === s) continue;
        gx = Math.max(l - o.r, o.l - r);
        gy = Math.max(t - o.b, o.t - b);
        ch = Math.max(gx, gy);
        if (ch < gS) return -1e9;
        g = gx < 0 && gy < 0 ? ch : Math.hypot(gx > 0 ? gx : 0, gy > 0 ? gy : 0);
        if (g < best) { best = g; if (best + bonus <= thr) return best; }
      }
      return best + L.centerBias * tmin;
    }

    function search(s, gS, gT) {
      var c = L.cell;
      var y0 = L.edge + s.h / 2, y1 = H - L.edge - s.h / 2;
      var x0, x1;
      if (s.bSide === "l") { x0 = x1 = -s.bShare * s.w + s.w / 2; }
      else if (s.bSide === "r") { x0 = x1 = W + s.bShare * s.w - s.w / 2; }
      else { x0 = L.edge + s.w / 2; x1 = W - L.edge - s.w / 2; }
      var bestScore = -1e9, bx = 0, by = 0, found = false;
      for (var cy = y0; cy <= y1 + .01; cy += c) {
        for (var cx = x0; cx <= x1 + .01; cx += (x1 > x0 ? c : 1e9)) {
          var sc = evaluate(s, cx, cy, gS, gT, bestScore);
          if (sc > bestScore + 1e-6) { bestScore = sc; bx = cx; by = cy; found = true; }
        }
      }
      return found && bestScore > -1e8 ? { x: bx, y: by } : null;
    }

    // relax the spacing step by step if the screen is too crowded
    var steps = [[L.gapSticker, L.gapText], [L.gapSticker * .66, L.gapText * .7], [L.gapSticker * .33, L.gapText * .4], [0, 0]];
    function put(s) {
      for (var k = 0; k < steps.length; k++) {
        var p = search(s, steps[k][0], steps[k][1]);
        if (p) { s.relaxed = k; return p; }
      }
      s.relaxed = steps.length;
      return { x: W / 2, y: H / 2 };
    }
    function rect(s, p) { return { l: p.x - s.w / 2, r: p.x + s.w / 2, t: p.y - s.h / 2, b: p.y + s.h / 2 }; }

    order.forEach(function(s) {
      var p = put(s);
      placed.push({ s: s, r: rect(s, p), p: p });
    });
    for (var round = 0; round < L.rounds; round++) {
      order.forEach(function(s) {
        var idx = -1;
        placed.forEach(function(q, i) { if (q.s === s) idx = i; });
        var p = put(s);
        placed[idx] = { s: s, r: rect(s, p), p: p };
      });
    }
    placed.forEach(function(q) { q.s.px = q.p.x; q.s.py = q.p.y; });
    // Crowded screen (small phone): the spreading search could not keep the full
    // spacing for every sticker, so fall back to tidy rows above and below the text.
    var crowded = list.some(function(s) { return s.relaxed > 0; });
    if (crowded) {
      var saved = list.map(function(s) { return [s.px, s.py, s.relaxed]; });
      if (!packRows(list, W, H, texts, header)) {
        list.forEach(function(s, i) { s.px = saved[i][0]; s.py = saved[i][1]; s.relaxed = saved[i][2]; });
      }
    }
  }


  // ---- real (rotated) shapes, used by the phone row layout -----------
  function polyOf(cx, cy, w, h, ang) {
    var c = Math.cos(ang), sn = Math.sin(ang), hw = w / 2, hh = h / 2;
    return [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(function(p) {
      return [cx + p[0] * c - p[1] * sn, cy + p[0] * sn + p[1] * c];
    });
  }
  function rectPoly(r) { return [[r.l, r.t], [r.r, r.t], [r.r, r.b], [r.l, r.b]]; }
  function segDist(px, py, ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay, t = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1);
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }
  // distance between two convex polygons, negative when they overlap
  function polyDist(A, B) {
    var polys = [A, B], k, i, j;
    for (k = 0; k < 2; k++) {
      var P = polys[k];
      for (i = 0; i < P.length; i++) {
        var q = P[(i + 1) % P.length], nx = q[1] - P[i][1], ny = P[i][0] - q[0];
        var a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9, v;
        for (j = 0; j < A.length; j++) { v = A[j][0] * nx + A[j][1] * ny; a0 = Math.min(a0, v); a1 = Math.max(a1, v); }
        for (j = 0; j < B.length; j++) { v = B[j][0] * nx + B[j][1] * ny; b0 = Math.min(b0, v); b1 = Math.max(b1, v); }
        if (a1 < b0 || b1 < a0) {
          // separated: the distance is the smallest vertex-to-edge distance
          var m = 1e9, X, Y;
          for (X = 0; X < 2; X++) {
            var U = polys[X], V = polys[1 - X];
            for (i = 0; i < U.length; i++) for (j = 0; j < V.length; j++) {
              var e = V[(j + 1) % V.length];
              m = Math.min(m, segDist(U[i][0], U[i][1], V[j][0], V[j][1], e[0], e[1]));
            }
          }
          return m;
        }
      }
    }
    return -1;
  }

  // Row layout: free bands above and below the text, stickers shared between
  // the rows, each row spread evenly from edge to edge with a small zigzag.
  function packRows(list, W, H, texts, header) {
    var L = LAYOUT;
    if (!texts.length) return false;
    var hmax = 0;
    list.forEach(function(s) { hmax = Math.max(hmax, s.oh); });
    var textTop = Math.min.apply(null, texts.map(function(r) { return r.t; }));
    var textBot = Math.max.apply(null, texts.map(function(r) { return r.b; }));
    var topStart = header ? header.b + L.gapHeader : L.edge;
    var bands = [[topStart, textTop - L.gapText], [textBot + L.gapText, H - L.edge]];
    var maxRows = bands.map(function(b) { return Math.max(0, Math.floor((b[1] - b[0] + L.gapRow) / (hmax + L.gapRow))); });
    var avail = W - 2 * L.edge;
    var vis = function(s) { return s.w * (1 - (s.bSide ? s.bShare : 0)); };
    var textPolys = texts.map(rectPoly), headPoly = header ? rectPoly(header) : null;
    // bleeding stickers first, and they go to the top row (as in the Figma), then wide to narrow
    var byWidth = list.slice().sort(function(a, b) {
      var pa = a.bSide ? 1 : 0, pb = b.bSide ? 1 : 0;
      return (pb - pa) || (b.w - a.w) || (list.indexOf(a) - list.indexOf(b));
    });
    // fixed seed: the same screen size always gives the same arrangement
    var sd = 7;
    var rnd = function() { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };

    function attempt(nt, nb, k) {
      var lines = [];
      [nt, nb].forEach(function(n, bi) {
        var bb = bands[bi], hb = bb[1] - bb[0];
        for (var r = 0; r < n; r++) lines.push({ cy: bb[0] + hb / n * (r + .5), lh: hb / n, multi: n > 1, items: [], used: 0 });
      });
      if (!lines.length) return false;
      for (var i = 0; i < byWidth.length; i++) {
        var s = byWidth[i], best = null, bestLeft = -1e9;
        for (var j = 0; j < lines.length; j++) {
          var need = lines[j].used + vis(s) + (lines[j].items.length ? L.gapSticker : 0);
          if (need <= avail && (avail - need > bestLeft || (s.bSide && !best))) { best = lines[j]; bestLeft = avail - need; }
          if (s.bSide && best) break;
        }
        if (!best) return false;
        best.used += vis(s) + (best.items.length ? L.gapSticker : 0);
        best.items.push(s);
      }
      var ok = true;
      lines.forEach(function(ln) {
        var items = ln.items.slice().sort(function(a, b) { return list.indexOf(a) - list.indexOf(b); });
        if (k > 0) items.sort(function() { return rnd() - .5; });
        var left = items.filter(function(s) { return s.bSide === "l"; });
        var right = items.filter(function(s) { return s.bSide === "r"; });
        var inner = items.filter(function(s) { return !s.bSide; });
        var segL = L.edge, segR = W - L.edge;
        left.forEach(function(s) { s.px = -s.bShare * s.w + s.w / 2; segL = Math.max(segL, s.px + s.w / 2 + L.gapSticker); });
        right.forEach(function(s) { s.px = W + s.bShare * s.w - s.w / 2; segR = Math.min(segR, s.px - s.w / 2 - L.gapSticker); });
        var sum = 0;
        inner.forEach(function(s) { sum += s.w; });
        var gap = (segR - segL - sum) / (inner.length + 1);
        if (gap < 0) ok = false;
        var x = segL + gap;
        inner.forEach(function(s) { s.px = x + s.w / 2; x += s.w + gap; });
        var room = Math.min(Math.max((ln.lh - hmax) / 2, 0), 8);
        items.forEach(function(s, idx) {
          s.py = ln.cy + (k > 0 ? (rnd() * 2 - 1) * room : room * (idx % 2 ? .6 : -.6));
          s.relaxed = 0;
        });
      });
      if (!ok) return false;
      // keep each sticker clear of the header and the text, whatever its tilt
      list.forEach(function(s) {
        for (var pass = 0; pass < 3; pass++) {
          var P = polyOf(s.px, s.py, s.ow, s.oh, s.ang);
          texts.concat(header ? [header] : []).forEach(function(o) {
            var need = (o === header ? L.gapHeader : L.gapText) * .85;
            var d = polyDist(P, rectPoly(o));
            if (d < need) { s.py += (s.py < (o.t + o.b) / 2 ? -1 : 1) * (need - d + .5); P = polyOf(s.px, s.py, s.ow, s.oh, s.ang); }
          });
        }
      });
      // check nothing touches the text, the header or another sticker (real rotated shapes)
      var polys = list.map(function(s) { return polyOf(s.px, s.py, s.ow, s.oh, s.ang); });
      var cores = list.map(function(s) { return polyOf(s.px, s.py, s.ow - 8, s.oh - 8, s.ang); });
      for (var a = 0; a < polys.length; a++) {
        var ys = polys[a].map(function(v) { return v[1]; });
        if (Math.min.apply(null, ys) < 4 || Math.max.apply(null, ys) > H - 4) return false;
        for (var t = 0; t < textPolys.length; t++) if (polyDist(polys[a], textPolys[t]) < L.gapText * .7) return false;
        if (headPoly && polyDist(polys[a], headPoly) < L.gapHeader * .7) return false;
        for (var c = a + 1; c < polys.length; c++) if (polyDist(cores[a], cores[c]) < L.gapRow * 2) return false;
      }
      return true;
    }

    // fewer rows first (more air between rows), then more rows; a few arrangements each
    var combos = [];
    for (var nt = 0; nt <= maxRows[0]; nt++) for (var nb = 0; nb <= maxRows[1]; nb++) if (nt + nb) combos.push([nt, nb]);
    combos.sort(function(a, b) { return (a[0] + a[1]) - (b[0] + b[1]) || b[0] - a[0]; });
    for (var ci = 0; ci < combos.length; ci++) {
      for (var k = 0; k < 40; k++) if (attempt(combos[ci][0], combos[ci][1], k)) return true;
    }
    return false;
  }

  function layout(force) {
    var hr = hero.getBoundingClientRect();
    var W = hr.width, H = hr.height;
    S.forEach(function(s) {
      s.el.style.translate = "none";
      s.el.style.rotate = "none";
      s.on = s.el.offsetParent !== null;
    });
    var list = S.filter(function(s) { return s.on; });
    list.forEach(function(s) {
      var r = s.el.getBoundingClientRect();
      s.w = r.width;
      s.h = r.height;
      s.ow = s.el.offsetWidth;
      s.oh = s.el.offsetHeight;
      var tm = /matrix\(([^)]+)\)/.exec(getComputedStyle(s.el).transform);
      var tv = tm ? tm[1].split(',') : null;
      s.ang = tv ? Math.atan2(parseFloat(tv[1]), parseFloat(tv[0])) : 0;
      s.bw = r.width - .35 * Math.max(0, r.width - s.el.offsetWidth);
      s.bh = r.height - .35 * Math.max(0, r.height - s.el.offsetHeight);
    });
    var rows = textRows(hr);
    var hdr = document.querySelector(".site-header");
    var space24 = px(getComputedStyle(document.documentElement).getPropertyValue("--space-24")) || 24;
    var header = null;
    if (hdr) {
      var q = hdr.getBoundingClientRect();
      // the header is fixed, so its position does not depend on the scroll: top + height
      var bottom = Math.max(px(getComputedStyle(hero).paddingTop) - space24, px(getComputedStyle(hdr).top) + hdr.offsetHeight);
      header = { l: q.left - hr.left, r: q.right - hr.left, t: -200, b: bottom };
    }
    var sig = [Math.round(W), Math.round(H), list.length, header ? Math.round(header.l) + ":" + Math.round(header.r) + ":" + Math.round(header.b) : "",
      rows.map(function(r) { return Math.round(r.l) + "," + Math.round(r.t) + "," + Math.round(r.r) + "," + Math.round(r.b); }).join("|"),
      list.map(function(s) { return Math.round(s.w); }).join(",")].join("/");
    if (!force && sig === lastSig) return false;
    lastSig = sig;
    computeLayout(list, W, H, rows, header);
    list.forEach(function(s) {
      s.el.style.setProperty("--x", s.px.toFixed(1) + "px");
      s.el.style.setProperty("--y", s.py.toFixed(1) + "px");
    });
    HW = W;
    HH = H;
    OB = rows.slice();
    if (header) OB.push(header);
    hero.classList.add("is-laid");
    return true;
  }

  /* ---------------------------- motion ----------------------------- */
  function retarget(s, now) {
    var a = s.tvx || s.tvy ? Math.atan2(s.tvy, s.tvx) + rand(-1.1, 1.1) : rand(0, 6.2832), v = rand(9, 18);
    s.tvx = Math.cos(a) * v;
    s.tvy = Math.sin(a) * v;
    s.next = now + rand(4, 9) * 1e3;
  }

  // Walls: a moving sticker stays whole inside the hero. A sticker that bleeds
  // in the layout only wiggles a little around its spot, so it stays cut at the edge.
  function wall(s) {
    if (s.bSide) {
      s.lx = s.hx - .12 * s.w;
      s.rx = s.hx + .10 * s.w;
    } else {
      s.lx = WALL_EDGE + s.w / 2;
      s.rx = HW - WALL_EDGE - s.w / 2;
    }
    s.ty = WALL_EDGE + s.h / 2;
    s.by = HH - WALL_EDGE - s.h / 2;
  }

  function measure() {
    var hr = hero.getBoundingClientRect();
    S.forEach(function(s) {
      s.el.style.translate = "none";
      s.el.style.rotate = "none";
      s.on = s.el.offsetParent !== null;
      if (!s.on) return;
      var r = s.el.getBoundingClientRect();
      s.hx = r.left - hr.left + r.width / 2;
      s.hy = r.top - hr.top + r.height / 2;
      s.x = 0;
      s.y = 0;
      wall(s);
    });
    pairs = [];
    for (var i = 0; i < S.length; i++) for (var j = i + 1; j < S.length; j++) {
      var p = S[i], q = S[j];
      if (!p.on || !q.on) continue;
      var gx = Math.abs(q.hx - p.hx) - (p.w + q.w) / 2, gy = Math.abs(q.hy - p.hy) - (p.h + q.h) / 2;
      pairs.push([ p, q, Math.min(GAP, Math.max(Math.max(gx, gy), 0)) ]);
    }
  }
  function ext(s, o) {
    return {
      l: o.l - s.bw / 2 - BLOCK_GAP,
      r: o.r + s.bw / 2 + BLOCK_GAP,
      t: o.t - s.bh / 2 - BLOCK_GAP,
      b: o.b + s.bh / 2 + BLOCK_GAP
    };
  }
  function insideE(E, x, y) {
    return x > E.l && x < E.r && y > E.t && y < E.b;
  }
  function blocks(s, dx, dy) {
    var x = s.hx + s.x, y = s.hy + s.y;
    for (var i = 0; i < OB.length; i++) {
      var E = ext(s, OB[i]);
      if (!insideE(E, x, y) && insideE(E, x + dx, y + dy)) return true;
    }
    return false;
  }

  function step(dt, now) {
    var i, s, j;
    for (i = 0; i < S.length; i++) {
      s = S[i];
      if (!s.on) continue;
      var px0 = s.hx + s.x, py0 = s.hy + s.y;
      if (!s.engaged && cursor && fine.matches) {
        var bx = hero.getBoundingClientRect(), cx = cursor.x - bx.left, cy = cursor.y - bx.top;
        if (Math.abs(cx - px0) <= s.w / 2 && Math.abs(cy - py0) <= s.h / 2) {
          var ax = px0 - cx, ay = py0 - cy, al = Math.hypot(ax, ay);
          if (al < 1) { ax = 0; ay = -1; al = 1; }
          s.fx = ax / al;
          s.fy = ay / al;
          s.engaged = true;
          s.sx = px0;
          s.sy = py0;
          s.st = now;
        }
      } else if (s.engaged && (Math.hypot(px0 - s.sx, py0 - s.sy) >= FLEE_DIST || now - s.st > 9e3)) {
        s.engaged = false;
        var v = rand(11, 16);
        s.tvx = s.fx * v;
        s.tvy = s.fy * v;
        s.next = now + rand(7, 11) * 1e3;
      }
      if (s.engaged) {
        s.tvx = s.fx * FLEE_SPEED;
        s.tvy = s.fy * FLEE_SPEED;
        s.next = now + 1e3;
      } else if (now > s.next) retarget(s, now);
      var k = Math.min(1, dt / (s.engaged ? FLEE_TAU : 1.8));
      s.vx += (s.tvx - s.vx) * k;
      s.vy += (s.tvy - s.vy) * k;
      px0 = s.hx + s.x;
      py0 = s.hy + s.y;
      var kk = 14 * dt;
      if (px0 - s.lx < WALL) {
        s.vx += (1 - (px0 - s.lx) / WALL) * kk;
        s.tvx = Math.abs(s.tvx);
      }
      if (s.rx - px0 < WALL) {
        s.vx -= (1 - (s.rx - px0) / WALL) * kk;
        s.tvx = -Math.abs(s.tvx);
      }
      if (py0 - s.ty < WALL) {
        s.vy += (1 - (py0 - s.ty) / WALL) * kk;
        s.tvy = Math.abs(s.tvy);
      }
      if (s.by - py0 < WALL) {
        s.vy -= (1 - (s.by - py0) / WALL) * kk;
        s.tvy = -Math.abs(s.tvy);
      }
      var Es = [], outs = [];
      for (j = 0; j < OB.length; j++) {
        var E = ext(s, OB[j]);
        Es.push(E);
        var wasOut = !insideE(E, px0, py0);
        outs.push(wasOut);
        if (!wasOut) {
          var dl = px0 - E.l, dr = E.r - px0, dtp = py0 - E.t, db = E.b - py0, mn = Math.min(dl, dr, dtp, db), nx = 0, ny = 0;
          if (mn === dl) nx = -1; else if (mn === dr) nx = 1; else if (mn === dtp) ny = -1; else ny = 1;
          s.tvx = nx * 12 + (ny ? s.tvx * .3 : 0);
          s.tvy = ny * 12 + (nx ? s.tvy * .3 : 0);
          s.vx += nx * 8 * dt;
          s.vy += ny * 8 * dt;
          s.next = now + 3e3;
        } else {
          var ddx = Math.max(E.l - px0, 0, px0 - E.r), ddy = Math.max(E.t - py0, 0, py0 - E.b), dd = Math.hypot(ddx, ddy);
          if (dd < WALL) {
            var f = (1 - dd / WALL) * kk;
            if (ddx >= ddy) {
              var sx = px0 < E.l ? -1 : 1;
              s.vx += sx * f;
              s.tvx = sx * Math.abs(s.tvx);
            }
            if (ddy >= ddx) {
              var sy = py0 < E.t ? -1 : 1;
              s.vy += sy * f;
              s.tvy = sy * Math.abs(s.tvy);
            }
          }
        }
      }
      var ox = s.x, oy = s.y;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.hx + s.x < s.lx) {
        s.x = s.lx - s.hx;
        s.vx = Math.abs(s.vx);
        s.tvx = Math.abs(s.tvx);
      }
      if (s.hx + s.x > s.rx) {
        s.x = s.rx - s.hx;
        s.vx = -Math.abs(s.vx);
        s.tvx = -Math.abs(s.tvx);
      }
      if (s.hy + s.y < s.ty) {
        s.y = s.ty - s.hy;
        s.vy = Math.abs(s.vy);
        s.tvy = Math.abs(s.tvy);
      }
      if (s.hy + s.y > s.by) {
        s.y = s.by - s.hy;
        s.vy = -Math.abs(s.vy);
        s.tvy = -Math.abs(s.tvy);
      }
      for (j = 0; j < OB.length; j++) {
        if (outs[j] && insideE(Es[j], s.hx + s.x, s.hy + s.y)) {
          if (!insideE(Es[j], s.hx + s.x, s.hy + oy)) {
            s.y = oy;
            s.vy = -s.vy;
            s.tvy = -s.tvy;
          } else if (!insideE(Es[j], s.hx + ox, s.hy + s.y)) {
            s.x = ox;
            s.vx = -s.vx;
            s.tvx = -s.tvx;
          } else {
            s.x = ox;
            s.y = oy;
            s.vx = -s.vx;
            s.vy = -s.vy;
            s.tvx = -s.tvx;
            s.tvy = -s.tvy;
          }
        }
      }
    }
    for (var it = 0; it < 3; it++) {
      for (i = 0; i < pairs.length; i++) {
        var a = pairs[i][0], b = pairs[i][1], gap = pairs[i][2];
        var dx = b.hx + b.x - (a.hx + a.x), dy = b.hy + b.y - (a.hy + a.y);
        var ox2 = (a.w + b.w) / 2 + gap - Math.abs(dx), oy2 = (a.h + b.h) / 2 + gap - Math.abs(dy);
        if (ox2 <= 0 || oy2 <= 0) {
          var sx2 = ox2 + SOFT, sy2 = oy2 + SOFT;
          if (sx2 > 0 && sy2 > 0) {
            var horiz = sx2 < sy2, f2 = (horiz ? sx2 : sy2) / SOFT * 14 * dt, sg;
            if (horiz) {
              sg = dx >= 0 ? 1 : -1;
              a.vx -= sg * f2;
              b.vx += sg * f2;
            } else {
              sg = dy >= 0 ? 1 : -1;
              a.vy -= sg * f2;
              b.vy += sg * f2;
            }
          }
          continue;
        }
        var hz = ox2 < oy2, sgn = (hz ? dx : dy) >= 0 ? 1 : -1, pen = (hz ? ox2 : oy2) / 2;
        if (hz) {
          var pa = pen, pb = pen;
          if (blocks(a, -sgn * pen, 0)) {
            pa = 0;
            pb = pen * 2;
          } else if (blocks(b, sgn * pen, 0)) {
            pb = 0;
            pa = pen * 2;
          }
          a.x -= sgn * pa;
          b.x += sgn * pb;
          a.tvx = -sgn * Math.abs(a.tvx);
          b.tvx = sgn * Math.abs(b.tvx);
          var rv = (b.vx - a.vx) * sgn;
          if (rv < 0) {
            a.vx += sgn * rv * .8;
            b.vx -= sgn * rv * .8;
          }
        } else {
          var qa = pen, qb = pen;
          if (blocks(a, 0, -sgn * pen)) {
            qa = 0;
            qb = pen * 2;
          } else if (blocks(b, 0, sgn * pen)) {
            qb = 0;
            qa = pen * 2;
          }
          a.y -= sgn * qa;
          b.y += sgn * qb;
          a.tvy = -sgn * Math.abs(a.tvy);
          b.tvy = sgn * Math.abs(b.tvy);
          var rw = (b.vy - a.vy) * sgn;
          if (rw < 0) {
            a.vy += sgn * rw * .8;
            b.vy -= sgn * rw * .8;
          }
        }
      }
    }
  }

  function paint(now) {
    var t = now / 1e3;
    for (var i = 0; i < S.length; i++) {
      var s = S[i];
      if (!s.on) continue;
      var rot = Math.sin(t * s.rf * 6.2832 + s.rp) * s.ra;
      s.el.style.translate = s.x.toFixed(2) + "px " + s.y.toFixed(2) + "px";
      s.el.style.rotate = rot.toFixed(2) + "deg";
    }
  }
  var last = 0, raf = 0, inView = true;
  function frame(now) {
    raf = 0;
    if (!running) return;
    var dt = last ? Math.min((now - last) / 1e3, .05) : .016;
    last = now;
    step(dt, now);
    paint(now);
    raf = requestAnimationFrame(frame);
  }
  function start() {
    if (reduce.matches || running || !inView || document.hidden) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }
  function initMotion() {
    var t0 = performance.now();
    S.forEach(function(s) {
      s.x = 0;
      s.y = 0;
      retarget(s, t0);
      s.vx = s.tvx;
      s.vy = s.tvy;
    });
  }

  /* ----------------------------- boot ------------------------------ */
  function relayout(force) {
    if (!layout(force)) return;
    measure();
    initMotion();
    if (reduce.matches) {
      S.forEach(function(s) { s.el.style.translate = ""; s.el.style.rotate = ""; });
    }
  }

  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    relayout(true);
    start();
  }
  var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  var guard = setTimeout(boot, 1500);
  fontsReady.then(function() { clearTimeout(guard); boot(); }, boot);
  if (document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener("loadingdone", function() { if (booted) relayout(false); });
  }

  hero.addEventListener("pointermove", function(e) {
    cursor = e.pointerType && e.pointerType !== "mouse" ? null : { x: e.clientX, y: e.clientY };
  }, { passive: true });
  hero.addEventListener("pointerleave", function() { cursor = null; });
  var rt = 0;
  function later() {
    clearTimeout(rt);
    rt = setTimeout(function() { if (booted) relayout(false); }, 120);
  }
  window.addEventListener("resize", later);
  if ("ResizeObserver" in window) new ResizeObserver(later).observe(hero);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function(en) {
      inView = en[0].isIntersecting;
      inView ? start() : stop();
    }).observe(hero);
  }
  document.addEventListener("visibilitychange", function() {
    document.hidden ? stop() : start();
  });
  var onReduce = function() {
    if (reduce.matches) {
      stop();
      S.forEach(function(s) { s.el.style.translate = ""; s.el.style.rotate = ""; });
    } else {
      relayout(true);
      start();
    }
  };
  reduce.addEventListener ? reduce.addEventListener("change", onReduce) : reduce.addListener(onReduce);
})();
