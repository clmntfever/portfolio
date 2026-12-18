(function() {
  "use strict";

  /* ==========================================================================
     SELECTED WORK: pinned section, vertical scroll drives the horizontal reel.
     One target position feeds the reel, the thumb and the counter.
     - Vertical scroll: the target is read from window.scrollY (unchanged).
     - Horizontal inputs (trackpad sideways, Shift + wheel, swipe, mouse drag, arrow keys):
       they move the same target directly, then copy it into window.scrollY so the page,
       the pinned section and the vertical scroll stay in step. No snapping to a card.
     The reel always follows the target with a smooth glide, drawn in requestAnimationFrame.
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
    reducedMotion: "simple", // "simple": same carousel, pinned, plain movement, no spring or inertia. "static": cards stacked, no pin (as on the live site).

    // HORIZONTAL INPUTS: trackpad sideways, Shift + wheel, swipe, mouse drag, arrow keys.
    // They all move one target. The reel follows it with a soft glide that never bounces.
    // follow*: how fast the reel catches its target (per second). Higher = tighter, lower = floatier.
    followDrag: 80,      // finger or mouse on the reel: stays almost glued to the pointer
    followWheel: 42,     // trackpad sideways (many small events) and the glide after a swipe
    followNotch: 16,     // mouse wheel with Shift (one big step at a time): a longer glide so the steps blend
    wheelNotchMs: 45,    // events further apart than this count as wheel steps, closer ones as a trackpad
    followKey: 24,       // arrow keys: a longer, softer glide
    wheelGain: 1,        // px the reel moves for 1 px of wheel (1 = it follows your fingers 1 to 1)
    flingSeconds: 0.45,  // how long a swipe or a drag keeps gliding after you let go (higher = glides longer)
    maxFling: 3200,      // top speed of that glide, px per second
    keyStep: 0.25,       // arrow key: part of a card the reel moves on each press (0.25 = a quarter of a card)
    keyHold: 1.4         // key held down: cards per second (steady, whatever the key repeat speed of the computer)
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
  // Horizontal target. on: the horizontal inputs own the target right now. t: target in reel px from the first card.
  // y: scroll position we last copied it to. v: glide speed after a swipe (px/s). w: follow speed. drag: pointer is down on the reel.
  var H = { on: false, ok: false, t: 0, y: 0, wy: -1, v: 0, w: 42, drag: false };
  var rootEl = document.documentElement;

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function springOn() { return !mqRM.matches; }
  // The page has scroll-behavior: smooth, which would start a slow animation on every call.
  // Horizontal inputs need the scroll position to land at once, so it is switched off for this one call.
  function jump(y) {
    rootEl.style.scrollBehavior = "auto";
    window.scrollTo(0, y);
    rootEl.style.scrollBehavior = "";
  }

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

  /* ---- horizontal target ---- */
  // True while the section is pinned on screen. Sideways gestures only count then, so they never pull the page.
  function pinned() {
    var t = measureTop(), y = window.pageYOffset;
    return y >= t - 1.5 && y <= t + M.S + 1.5;
  }
  // Take over the target. It starts where the page is now, or where we left it (no rounding drift).
  function hStart() {
    if (H.on) return;
    if (!(H.ok && Math.abs(window.pageYOffset - H.y) < 1.5)) H.t = clamp(progress() * M.D, 0, M.D);
    H.on = true;
    H.v = 0;
  }
  function hSet(t, follow) {
    H.t = clamp(t, 0, M.D);
    H.w = follow;
    H.v = 0;
    req();
  }
  // Glide after a swipe or a drag. Plain friction, it just slows down, there is no snap to a card.
  function hGlide(dt) {
    if (!H.drag && H.v) {
      if (!springOn()) H.v = 0;
      else {
        H.t += H.v * dt;
        H.v *= Math.exp(-dt / CONFIG.flingSeconds);
        if (Math.abs(H.v) < 6) H.v = 0;
      }
    }
    if (H.t <= 0) { H.t = 0; if (H.v < 0) H.v = 0; }
    else if (H.t >= M.D) { H.t = M.D; if (H.v > 0) H.v = 0; }
  }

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
    var h = H.on;                       // horizontal inputs own the target
    if (h) hGlide(dt);
    var p = h ? H.t / M.D : progress();
    var tx = M.x0 + (M.x1 - M.x0) * p;
    var tt = p * M.R;
    var on = springOn();
    var moving = false;

    if (on) {
      var k = P.stiffness, c = P.damping, tk = P.thumbStiffness, tc = P.thumbDamping;
      var lo = M.x1 - CONFIG.overscroll, hi = M.x0 + CONFIG.overscroll;
      var tlo = -CONFIG.thumbOvershoot, thi = M.R + CONFIG.thumbOvershoot;
      if (h) {
        // critically damped glide: no overshoot, hard stop at both ends
        k = tk = H.w * H.w; c = tc = 2 * H.w;
        lo = M.x1; hi = M.x0; tlo = 0; thi = M.R;
      } else if (Math.abs(tx - pos) > M.vw * 2) { pos = tx; vel = 0; }   // big jump (anchor link, Home key): no fly-by
      var r = spring(pos, vel, tx, k, c, P.mass, dt);
      pos = clamp(r[0], lo, hi);
      vel = r[1];
      var t = spring(tpos, tvel, tt, tk, tc, 1, dt);
      tpos = clamp(t[0], tlo, thi);
      tvel = t[1];
      moving = Math.abs(tx - pos) > 0.05 || Math.abs(vel) > 0.5 || Math.abs(tt - tpos) > 0.05 || Math.abs(tvel) > 0.5;
      if (!moving) { pos = tx; vel = 0; tpos = tt; tvel = 0; }
    } else {
      pos = tx; vel = 0; tpos = tt; tvel = 0;
    }
    if (h) {
      // keep the page scroll position in step with the target (one write per frame, at once, no smooth scroll)
      var y = measureTop() + p * M.S;
      if (Math.abs(y - H.wy) > 0.01) { jump(y); H.wy = y; H.y = window.pageYOffset; H.ok = true; }
    }
    draw(on);
    drawCounter(p);
    var busy = moving || (h && (H.drag || H.v !== 0));
    if (h && !busy) H.on = false;       // everything is still: vertical scroll reads the target again
    if (busy) raf = requestAnimationFrame(frame);
  }
  function req() {
    if (!raf && !M.st) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  function init() {
    measure();
    H.on = false; H.ok = false; H.v = 0; H.wy = -1;
    if (M.st) { clearInline(); return; }
    var p = progress();
    pos = M.x0 + (M.x1 - M.x0) * p; vel = 0;
    tpos = p * M.R; tvel = 0;
    draw(springOn());
    idx = -1;
    drawCounter(p);
  }

  /* ---- events: scroll, resize, fonts, layout changes ---- */
  window.addEventListener("scroll", function() {
    // The page was moved by something else (vertical scroll, a link, a key): that wins, the target is read from the scroll again.
    if (H.on && Math.abs(window.pageYOffset - H.y) > 2) { H.on = false; H.v = 0; }
    req();
  }, { passive: true });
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
  function bringCard(k) {
    var y = yForCard(k);
    if (Math.abs(window.pageYOffset - y) > 2) window.scrollTo(0, y);
  }
  cards.forEach(function(c, k) {
    c.addEventListener("focusin", function() {
      if (M.st) return;
      // A press on a card may turn into a drag: wait for the release before centering it (see the pointer code below).
      if (dn && !dn.lock) { dn.card = k; return; }
      // Run now and once more next frame: some browsers (WebKit) run their own focus scroll after this event.
      bringCard(k);
      requestAnimationFrame(function() { bringCard(k); });
    });
  });

  /* ---- 2. trackpad sideways, Shift + wheel: moves the target, the reel glides to it ----
     Only when the gesture is clearly horizontal, the section is pinned and the reel can still move that way,
     so vertical scrolling is never captured and the browser back swipe still works at the ends. */
  var lastWheelT = 0;
  stage.addEventListener("wheel", function(e) {
    if (M.st || e.ctrlKey) return;
    var ax = Math.abs(e.deltaX), ay = Math.abs(e.deltaY), d;
    if (e.shiftKey && ay >= ax && ay > 0) d = e.deltaY;          // Shift + mouse wheel (Windows, Linux, Firefox)
    else if (ax >= 1 && ax > ay * 1.2) d = e.deltaX;             // trackpad sideways (and Shift + wheel on macOS)
    else return;                                                 // up and down: the page scrolls as usual
    if (e.deltaMode === 1) d *= 16; else if (e.deltaMode === 2) d *= M.vw;
    if (!pinned()) return;
    var cur = H.on ? H.t : progress() * M.D;
    if ((d < 0 && cur <= 0.5) || (d > 0 && cur >= M.D - 0.5)) return;
    e.preventDefault();
    var gap = lastWheelT ? e.timeStamp - lastWheelT : 1e3;
    lastWheelT = e.timeStamp;
    hStart();
    hSet(H.t + d * CONFIG.wheelGain, gap > CONFIG.wheelNotchMs ? CONFIG.followNotch : CONFIG.followWheel);
  }, { passive: false });

  /* ---- 3. swipe with a finger, drag with a mouse or a pen: the reel follows the pointer, then glides on ----
     The page stays free to scroll up and down (touch-action: pan-y pinch-zoom on the stage, see work.css).
     No snap to a card: it keeps the speed you let go with and slows down by itself. */
  var dn = null, swallowClick = 0;
  stage.addEventListener("pointerdown", function(e) {
    if (M.st || pill.contains(e.target)) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dn = { id: e.pointerId, x: e.clientX, y: e.clientY, lock: false, h0: 0, card: -1, s: [{ x: e.clientX, t: e.timeStamp }] };
  });
  stage.addEventListener("pointermove", function(e) {
    if (!dn || e.pointerId !== dn.id) return;
    var dx = e.clientX - dn.x, dy = e.clientY - dn.y;
    if (!dn.lock) {
      if (Math.abs(dx) < CONFIG.swipeSlop) return;
      if (Math.abs(dx) <= Math.abs(dy) || !pinned()) { dn = null; return; }   // up and down: the page handles it
      dn.lock = true;
      hStart();
      dn.h0 = H.t;
      dn.x = e.clientX;               // the reel follows from here: no catch-up jump for the first few pixels
      dx = 0;
      H.drag = true;
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      stage.classList.add("is-dragging");
      var sel = window.getSelection && window.getSelection();
      if (sel && sel.rangeCount) sel.removeAllRanges();
    }
    dn.s.push({ x: e.clientX, t: e.timeStamp });
    while (dn.s.length > 2 && e.timeStamp - dn.s[0].t > 60) dn.s.shift();
    hSet(dn.h0 - dx, CONFIG.followDrag);
  });
  function endSwipe(e) {
    if (!dn || e.pointerId !== dn.id) return;
    var d = dn; dn = null;
    if (!d.lock) {
      if (d.card >= 0) { bringCard(d.card); requestAnimationFrame(function() { bringCard(d.card); }); }
      return;
    }
    H.drag = false;
    stage.classList.remove("is-dragging");
    try { stage.releasePointerCapture(e.pointerId); } catch (err) {}
    swallowClick = e.timeStamp;
    var v = 0, a = d.s[0], b = d.s[d.s.length - 1];
    // let go with the finger still moving: keep that speed. Stopped before letting go: stay where it is.
    if (e.type === "pointerup" && springOn() && b.t > a.t && e.timeStamp - b.t < 80) v = -(b.x - a.x) / (b.t - a.t) * 1000;
    H.v = clamp(v, -CONFIG.maxFling, CONFIG.maxFling);
    H.w = CONFIG.followWheel;
    req();
  }
  stage.addEventListener("pointerup", endSwipe);
  stage.addEventListener("pointercancel", endSwipe);
  stage.addEventListener("lostpointercapture", endSwipe);
  stage.addEventListener("click", function(e) {
    if (swallowClick && e.timeStamp - swallowClick < 400) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  // no ghost image when a link or a picture is dragged, and no text selection while dragging
  stage.addEventListener("dragstart", function(e) { e.preventDefault(); });
  stage.addEventListener("selectstart", function(e) { if (dn && dn.lock) e.preventDefault(); });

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

  /* ---- 5. keyboard ----
     Arrow keys move the target by a part of a card and the reel glides, they never jump to the next card.
     On the track (slider): arrows, page keys, home, end. Anywhere else while the section is pinned: left and right.
     Tab always leaves. */
  var lastKeyT = 0;
  // One press moves by "base" cards. Held down, the reel moves at a steady speed whatever the key repeat rate is.
  function keyRel(e, dir, base) {
    var dt = lastKeyT ? (e.timeStamp - lastKeyT) / 1000 : 0;
    lastKeyT = e.timeStamp;
    if (e.repeat && dt > 0 && dt < 0.5) return dir * M.pitch * CONFIG.keyHold * Math.min(dt, 0.1);
    return dir * M.pitch * base;
  }
  function keyGo(to) {
    hStart();
    hSet(to, CONFIG.followKey);
  }
  pill.addEventListener("keydown", function(e) {
    if (M.st || e.altKey || e.ctrlKey || e.metaKey) return;
    var rel = 0, abs = null;
    switch (e.key) {
      case "ArrowRight": case "ArrowDown": rel = keyRel(e, 1, CONFIG.keyStep); break;
      case "ArrowLeft": case "ArrowUp": rel = keyRel(e, -1, CONFIG.keyStep); break;
      case "PageDown": rel = keyRel(e, 1, 1); break;
      case "PageUp": rel = keyRel(e, -1, 1); break;
      case "Home": abs = 0; break;
      case "End": abs = M.D; break;
      default: return;
    }
    e.preventDefault();
    hStart();
    keyGo(abs === null ? H.t + rel : abs);
  });
  document.addEventListener("keydown", function(e) {
    if (e.defaultPrevented || M.st || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    var a = document.activeElement;
    var inside = !!(a && stage.contains(a));
    if (!inside && a && a !== document.body && a !== document.documentElement) return;   // typing or focus somewhere else
    if (!inside && !pinned()) return;
    e.preventDefault();
    hStart();
    keyGo(H.t + keyRel(e, dir, CONFIG.keyStep));
  });

  if (totalEl) totalEl.textContent = String(n);
  pill.setAttribute("aria-valuemax", String(n));
  lastW = stage.clientWidth;
  init();
  req();
})();
