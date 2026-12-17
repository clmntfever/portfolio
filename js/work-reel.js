(function() {
  "use strict";

  /* ==========================================================================
     SELECTED WORK: pinned section, vertical scroll drives the horizontal reel.
     Single source of truth = window vertical scroll position.
     Every gesture (wheel, trackpad, swipe, thumb drag, click, keyboard) only
     changes window.scrollY. The reel, the thumb and the counter are drawn from it.
     ========================================================================== */

  /* ---- CONFIG: tune the feel here -----------------------------------------
     preset         "soft", "medium" or "bouncy". Quick test in the browser console:
                    window.WORK_REEL_PRESET = "bouncy" (before the page loads).
     stiffness      Spring strength. Higher = the cards catch up with the scroll faster.
                    While you scroll, the cards trail the scroll by about (damping / stiffness) seconds
                    of movement, so keep damping / stiffness under 0.05 to avoid a "heavy" feel.
     damping        Friction. Lower = more overshoot and wobble. Damping ratio =
                    damping / (2 * sqrt(stiffness * mass)). Under 1 means a little overshoot.
     mass           Weight of the reel. Higher = slower and heavier. Keep 1 unless needed.
     scaleEdge      How much a side card shrinks (0.04 = 4%).
     thumbStiffness Spring strength of the thumb on the track.
     thumbDamping   Friction of the thumb. Lower = more elastic.
     ------------------------------------------------------------------------ */
  var CONFIG = {
    preset: "medium",
    presets: {
      soft:   { stiffness: 420, damping: 30, mass: 1, scaleEdge: 0.03,  thumbStiffness: 420, thumbDamping: 28 },
      medium: { stiffness: 520, damping: 24, mass: 1, scaleEdge: 0.045, thumbStiffness: 520, thumbDamping: 24 },
      bouncy: { stiffness: 640, damping: 18, mass: 1, scaleEdge: 0.06,  thumbStiffness: 640, thumbDamping: 18 }
    },
    // SCROLL RATIO: px the cards move for 1 px of page scroll. 1 = the cards follow the scroll 1 to 1
    // (measured 1.00 at 1440x900 and 393x852). Higher = faster cards and a shorter pinned section,
    // for example 1.3 means the section is pinned for 1 / 1.3 of the distance. Lower = slower and longer.
    scrollRatio: 1,
    overscroll: 36,      // max px the reel may overshoot beyond the first or last card
    thumbOvershoot: 3,   // max px the thumb may overshoot beyond the track ends
    opacityEdge: 0.25,   // side cards fade by this much (same as the live site)
    swipeSlop: 6,        // px of finger movement before a swipe is read as horizontal
    reducedMotion: "static" // "static": cards stacked, no pin (as on the live site). "simple": pinned, plain movement, no spring.
  };

  var track = document.getElementById("work-track");
  var stage = document.getElementById("work-stage");
  var reel = document.getElementById("work-reel");
  var pill = document.getElementById("work-pill");
  var thumb = document.getElementById("work-fill");
  var countEl = document.getElementById("work-count");
  var totalEl = document.getElementById("work-total");
  if (!track || !stage || !reel || !pill || !thumb) return;

  var cards = [].slice.call(reel.children);
  var n = cards.length;
  var mqRM = window.matchMedia("(prefers-reduced-motion: reduce)");
  var P = CONFIG.presets[window.WORK_REEL_PRESET] || CONFIG.presets[CONFIG.preset];

  var M = { st: false, top: 0, D: 1, vw: 0, cw: 0, g: 0, pitch: 1, x0: 0, x1: 0, R: 1 };
  var pos = 0, vel = 0;          // reel x position and speed (px, px/s)
  var tpos = 0, tvel = 0;        // thumb x position and speed
  var idx = -1;                  // current card index shown in the counter
  var raf = 0, last = 0;
  var dragging = false;

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function springOn() { return !mqRM.matches; }

  /* ---- measure (layout reads happen here only, never inside the frame loop) ---- */
  function measure() {
    var vw = stage.clientWidth;   // real layout width of the pinned stage (excludes any scrollbar or gutter)
    var cw = cards[0].offsetWidth;
    var ch = cards[0].offsetHeight;
    var g = parseFloat(getComputedStyle(reel).columnGap) || 30;
    var navH = pill.parentNode.offsetHeight || 20;
    var navMt = parseFloat(getComputedStyle(pill.parentNode).marginTop) || 0;
    var x0 = (vw - cw) / 2;
    var x1 = x0 - (n - 1) * (cw + g);
    M.vw = vw; M.cw = cw; M.g = g; M.pitch = cw + g;
    M.x0 = x0; M.x1 = x1;
    M.D = Math.max(1, x0 - x1);               // horizontal distance of the reel, in px
    M.S = M.D / CONFIG.scrollRatio;           // vertical scroll length that drives it, in px
    var vh = window.innerHeight;   // read on width change, load and orientation only, so the mobile address bar cannot make it flip
    var need = ch + navMt + navH + 24;
    var reduced = mqRM.matches && CONFIG.reducedMotion === "static";
    M.st = reduced || vh < need;
    document.body.classList.toggle("is-static", M.st);
    track.style.setProperty("--work-d", M.st ? "0px" : M.S + "px");
    measureTop();
    M.R = Math.max(1, pill.clientWidth - 4 - thumb.offsetWidth);
  }
  // The track top is read fresh each time (one cheap read), so content that shifts above the section
  // (images, fonts, reveal animations) can never leave the reel a few pixels away from its target.
  function measureTop() {
    M.top = track.getBoundingClientRect().top + window.pageYOffset;
    return M.top;
  }

  /* ---- scroll position <-> progress (0..1) ---- */
  function progress() { return clamp(-track.getBoundingClientRect().top / M.S, 0, 1); }
  function yForCard(k) { return measureTop() + M.S * (clamp(k, 0, n - 1) / (n - 1)); }
  function goToCard(k, instant) {
    var y = yForCard(k);
    var smooth = !instant && !mqRM.matches;
    window.scrollTo({ top: y, left: 0, behavior: smooth ? "smooth" : "auto" });
  }
  function currentCard() { return Math.round(progress() * (n - 1)); }

  /* ---- spring step (semi-implicit Euler, small sub-steps for stability) ---- */
  function spring(x, v, target, k, c, m, dt) {
    var steps = Math.max(1, Math.ceil(dt / (1 / 120)));
    var h = dt / steps;
    for (var i = 0; i < steps; i++) {
      v += ((-k * (x - target) - c * v) / m) * h;
      x += v * h;
    }
    return [x, v];
  }

  /* ---- draw ---- */
  function drawCounter(p) {
    var k = Math.round(p * (n - 1));
    if (k === idx) return;
    idx = k;
    if (countEl) countEl.textContent = String(k + 1);
    pill.setAttribute("aria-valuenow", String(k + 1));
    pill.setAttribute("aria-valuetext", "Project " + (k + 1) + " of " + n);
  }
  function draw(withSpring) {
    reel.style.transform = "translate(" + pos.toFixed(2) + "px,0)";
    // Cards never rotate, tilt or move up or down. Only a small scale and a fade for the side cards.
    for (var k = 0; k < n; k++) {
      var cx = pos + k * M.pitch + M.cw / 2;
      var ds = (cx - M.vw / 2) / M.pitch;
      var a = Math.min(1, Math.abs(ds));
      var sc = 1 - (withSpring ? P.scaleEdge : 0.04) * a;
      cards[k].style.transform = "scale(" + sc.toFixed(4) + ")";
      cards[k].style.opacity = (1 - CONFIG.opacityEdge * a).toFixed(3);
    }
    var s = dragging ? " scale(1.08)" : "";
    thumb.style.transform = "translate(" + tpos.toFixed(2) + "px,0)" + s;
  }
  function clearInline() {
    reel.style.transform = "";
    cards.forEach(function(c) { c.style.transform = ""; c.style.opacity = ""; });
    thumb.style.transform = "";
  }

  /* ---- frame loop: runs only while something is moving ---- */
  function frame(now) {
    raf = 0;
    if (M.st) return;
    var dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;
    var p = progress();
    var tx = M.x0 + (M.x1 - M.x0) * p;
    var tt = p * M.R;
    var on = springOn();
    var moving = false;

    if (on) {
      if (Math.abs(tx - pos) > M.vw * 2) { pos = tx; vel = 0; }   // big jump (anchor link, Home key): no fly-by
      var r = spring(pos, vel, tx, P.stiffness, P.damping, P.mass, dt);
      pos = clamp(r[0], M.x1 - CONFIG.overscroll, M.x0 + CONFIG.overscroll);
      vel = r[1];
      var t = spring(tpos, tvel, tt, P.thumbStiffness, P.thumbDamping, 1, dt);
      tpos = clamp(t[0], -CONFIG.thumbOvershoot, M.R + CONFIG.thumbOvershoot);
      tvel = t[1];
      moving = Math.abs(tx - pos) > 0.05 || Math.abs(vel) > 0.5 || Math.abs(tt - tpos) > 0.05 || Math.abs(tvel) > 0.5;
      if (!moving) { pos = tx; vel = 0; tpos = tt; tvel = 0; }
    } else {
      pos = tx; vel = 0; tpos = tt; tvel = 0;
    }
    draw(on);
    drawCounter(p);
    if (moving) raf = requestAnimationFrame(frame);
  }
  function req() {
    if (!raf && !M.st) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  function init() {
    measure();
    if (M.st) { clearInline(); return; }
    var p = progress();
    pos = M.x0 + (M.x1 - M.x0) * p; vel = 0;
    tpos = p * M.R; tvel = 0;
    draw(springOn());
    idx = -1;
    drawCounter(p);
  }

  /* ---- events: scroll, resize, fonts, layout changes ---- */
  window.addEventListener("scroll", req, { passive: true });
  var lastW = 0, rz = 0;
  function onResize() {
    if (rz) return;
    rz = requestAnimationFrame(function() {
      rz = 0;
      var w = stage.clientWidth;
      // Mobile address bar only changes the height: nothing to recompute (the stage uses svh).
      if (w === lastW && M.S > 1 && !M.st) { measureTop(); req(); return; }
      lastW = w;
      init(); req();
    });
  }
  window.addEventListener("resize", onResize);
  window.addEventListener("orientationchange", function() { setTimeout(onResize, 120); });
  if (mqRM.addEventListener) mqRM.addEventListener("change", function() { init(); req(); });
  window.addEventListener("load", function() { lastW = 0; onResize(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function() { lastW = 0; onResize(); });
  if ("ResizeObserver" in window) {
    new ResizeObserver(function() { if (!M.st) { measureTop(); req(); } }).observe(document.body);
  }
  // overflow: clip already blocks it, this is the safety net for browsers that scroll hidden boxes on focus
  stage.addEventListener("scroll", function() { stage.scrollLeft = 0; });

  /* ---- 1. focus on a card brings it to the center ---- */
  cards.forEach(function(c, k) {
    c.addEventListener("focusin", function() {
      if (M.st) return;
      // Run now and once more next frame: some browsers (WebKit) run their own focus scroll after this event.
      function bring() {
        var y = yForCard(k);
        if (Math.abs(window.pageYOffset - y) > 2) window.scrollTo(0, y);
      }
      bring();
      requestAnimationFrame(bring);
    });
  });

  /* ---- 2. trackpad or wheel sideways = vertical scroll (stays in sync) ----
     Only when the gesture is clearly horizontal and the section can still move that way,
     so vertical scrolling is never captured and the browser back swipe still works at the ends. */
  stage.addEventListener("wheel", function(e) {
    if (M.st || e.ctrlKey) return;
    var ax = Math.abs(e.deltaX), ay = Math.abs(e.deltaY);
    if (ax < 1 || ax <= ay * 1.2) return;
    var p = progress();
    if ((e.deltaX < 0 && p <= 0.001) || (e.deltaX > 0 && p >= 0.999)) return;
    e.preventDefault();
    window.scrollBy(0, e.deltaX * (e.deltaMode === 1 ? 16 : 1) * (M.S / M.D));
  }, { passive: false });

  /* ---- 3. swipe sideways on touch or pen: the reel follows the finger 1 to 1, then snaps to a card ---- */
  var sw = null, swallowClick = 0;
  stage.addEventListener("pointerdown", function(e) {
    if (M.st || e.pointerType === "mouse" || pill.contains(e.target)) return;
    sw = { id: e.pointerId, x: e.clientX, y: e.clientY, y0: window.pageYOffset, lock: false, t: [{ x: e.clientX, t: e.timeStamp }] };
  });
  stage.addEventListener("pointermove", function(e) {
    if (!sw || e.pointerId !== sw.id) return;
    var dx = e.clientX - sw.x, dy = e.clientY - sw.y;
    if (!sw.lock) {
      if (Math.abs(dx) < CONFIG.swipeSlop) return;
      if (Math.abs(dx) > Math.abs(dy)) sw.lock = true; else { sw = null; return; }
    }
    sw.t.push({ x: e.clientX, t: e.timeStamp });
    if (sw.t.length > 6) sw.t.shift();
    var top = measureTop();
    window.scrollTo(0, clamp(sw.y0 - dx * (M.S / M.D), top, top + M.S));
  });
  function endSwipe(e) {
    if (!sw || e.pointerId !== sw.id) return;
    var s = sw; sw = null;
    if (!s.lock) return;
    swallowClick = e.timeStamp;
    var a = s.t[0], b = s.t[s.t.length - 1];
    var v = b.t > a.t ? (b.x - a.x) / (b.t - a.t) * 1000 : 0;       // px/s, negative = swipe left
    var fling = clamp(-v * 0.18, -M.pitch, M.pitch);                  // a short push, at most one card
    var k = Math.round(clamp((window.pageYOffset + fling - measureTop()) / M.S, 0, 1) * (n - 1));
    goToCard(k);
  }
  stage.addEventListener("pointerup", endSwipe);
  stage.addEventListener("pointercancel", function(e) { if (sw && e.pointerId === sw.id) sw = null; });
  stage.addEventListener("click", function(e) {
    if (swallowClick && e.timeStamp - swallowClick < 400) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  /* ---- 4. the track: drag the thumb, click a step ---- */
  var drag = null;
  pill.addEventListener("pointerdown", function(e) {
    if (M.st) return;
    var r = pill.getBoundingClientRect();
    var tl = r.left + 2 + tpos, tr = tl + thumb.offsetWidth;
    var onThumb = e.clientX >= tl - 6 && e.clientX <= tr + 6;
    if (!onThumb) {
      var p = clamp((e.clientX - r.left - 2 - thumb.offsetWidth / 2) / M.R, 0, 1);
      goToCard(Math.round(p * (n - 1)));
      pill.focus({ preventScroll: true });
      return;
    }
    drag = { id: e.pointerId, grab: e.clientX - tl, left: r.left };
    dragging = true;
    pill.classList.add("is-drag");
    try { pill.setPointerCapture(e.pointerId); } catch (err) {}
    e.preventDefault();
    pill.focus({ preventScroll: true });
    req();
  });
  pill.addEventListener("pointermove", function(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var p = clamp((e.clientX - drag.left - 2 - drag.grab) / M.R, 0, 1);
    window.scrollTo(0, measureTop() + p * M.S);
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null; dragging = false;
    pill.classList.remove("is-drag");
    req();
  }
  pill.addEventListener("pointerup", endDrag);
  pill.addEventListener("pointercancel", endDrag);
  pill.addEventListener("lostpointercapture", endDrag);

  /* ---- 5. keyboard on the track (slider): arrows, page keys, home, end. Tab always leaves. ---- */
  pill.addEventListener("keydown", function(e) {
    if (M.st) return;
    var k = currentCard(), to = null;
    switch (e.key) {
      case "ArrowRight": case "ArrowDown": case "PageDown": to = k + 1; break;
      case "ArrowLeft": case "ArrowUp": case "PageUp": to = k - 1; break;
      case "Home": to = 0; break;
      case "End": to = n - 1; break;
      default: return;
    }
    e.preventDefault();
    goToCard(to);
  });

  if (totalEl) totalEl.textContent = String(n);
  pill.setAttribute("aria-valuemax", String(n));
  lastW = stage.clientWidth;
  init();
  req();
})();
