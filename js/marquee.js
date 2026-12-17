(function() {
  "use strict";
  var root = document.querySelector(".marquee");
  if (!root) return;
  var rowEls = Array.prototype.slice.call(root.querySelectorAll(".marquee__row"));
  if (!rowEls.length) return;

  /* ------------------------------------------------------------------
     MARQUEE CONFIG (v2.3): speed and inertia live here
     ------------------------------------------------------------------ */
  var CONFIG = {
    speed: [24, 20],      // slow drift in px per second, row 1 then row 2 (bigger = faster)
    direction: [-1, 1],   // -1 = row goes left, 1 = row goes right
    resumeSeconds: 0.9,   // time to ease back into the drift after a pause, a drag or a wheel
    pauseSeconds: 0.3,    // time to come to a soft stop when you hover or focus the bar
    inertiaSeconds: 0.9,  // how long a fling keeps gliding after you let go (bigger = glides longer)
    maxFling: 2600,       // top speed of a fling, px per second
    dragSlop: 6,          // px a finger must move sideways before it counts as a drag
    wheelGain: 1,         // trackpad: 1 = the bar follows your fingers 1 to 1
    wheelIdleMs: 160,     // the wheel counts as stopped after this silence, then the drift resumes
    keyStep: 220          // px the bar glides on each left / right arrow key
  };

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var rows = rowEls.map(function(el, i) {
    return {
      el: el,
      pos: 0,        // 0 to period: how far the row is shifted
      period: 0,     // width of one group of tools (the row repeats every period)
      dir: CONFIG.direction[i] === undefined ? (i % 2 ? 1 : -1) : CONFIG.direction[i],
      speed: CONFIG.speed[i] === undefined ? CONFIG.speed[0] : CONFIG.speed[i]
    };
  });
  var gain = 1;          // 0 = drift stopped, 1 = full drift (eases between the two)
  var fling = 0;         // extra speed from your last drag or key, px per second
  var hover = false;
  var focused = false;
  var dragging = false;
  var wheelUntil = 0;
  var inView = true;
  var raf = 0;
  var last = 0;
  var down = null;
  var samples = [];

  var mod = function(v, m) { return ((v % m) + m) % m; };

  /* ---- hand over from the CSS animation without a jump ---- */
  function readShift(el) {
    var t = getComputedStyle(el).transform;
    var m = /matrix\(([^)]+)\)/.exec(t);
    return m ? parseFloat(m[1].split(",")[4]) || 0 : 0;
  }
  var startShift = rowEls.map(readShift);
  root.classList.add("marquee--js");   // turns the CSS animation off (see home.css)

  /* ---- sizes: enough copies to fill any screen, period of one group ---- */
  function measure() {
    var vw = root.clientWidth || window.innerWidth;
    rows.forEach(function(r, i) {
      var groups = r.el.querySelectorAll(".marquee__group");
      if (!groups.length) return;
      var period = r.period;
      if (groups.length > 1) {
        period = groups[1].getBoundingClientRect().left - groups[0].getBoundingClientRect().left;
      } else {
        period = groups[0].getBoundingClientRect().width;
      }
      if (!(period > 20)) return;
      var need = Math.ceil(vw / period) + 2;
      while (groups.length < need) {
        var c = groups[0].cloneNode(true);
        c.setAttribute("aria-hidden", "true");     // copies are for the eye only
        r.el.appendChild(c);
        groups = r.el.querySelectorAll(".marquee__group");
      }
      if (r.period) r.pos = r.pos / r.period * period;     // keep the same spot if sizes change
      else r.pos = mod(startShift[i], period);
      r.period = period;
    });
    draw();
  }

  function draw() {
    rows.forEach(function(r) {
      if (!r.period) return;
      r.pos = mod(r.pos, r.period);
      r.el.style.transform = "translate3d(" + (r.pos - r.period).toFixed(2) + "px,0,0)";
    });
  }

  function shift(dx) {
    rows.forEach(function(r) { r.pos += dx; });
    draw();
  }

  /* ---- animation loop: runs only while something moves ---- */
  function paused(now) {
    return reduce.matches || hover || focused || dragging || now < wheelUntil;
  }
  function frame(now) {
    raf = 0;
    var dt = last ? Math.min((now - last) / 1e3, .05) : .016;
    last = now;
    var target = paused(now) ? 0 : 1;
    if (dragging || now < wheelUntil) gain = 0;
    else gain += (target - gain) * (1 - Math.exp(-dt / (target ? CONFIG.resumeSeconds : CONFIG.pauseSeconds)));
    if (target === 0 && gain < .002) gain = 0;
    if (!dragging) {
      fling *= Math.exp(-dt / CONFIG.inertiaSeconds);
      if (Math.abs(fling) < .5) fling = 0;
    }
    rows.forEach(function(r) {
      r.pos += (r.dir * r.speed * gain + (dragging ? 0 : fling)) * dt;
    });
    draw();
    if (inView && !document.hidden && (target === 1 || gain > 0 || fling !== 0 || dragging || now < wheelUntil)) {
      raf = requestAnimationFrame(frame);
    } else {
      last = 0;
    }
  }
  function wake() {
    if (raf || !inView || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  }

  /* ---- pause: hover (mouse) and keyboard focus ---- */
  root.addEventListener("pointerenter", function(e) {
    if (e.pointerType === "mouse" || e.pointerType === "pen") hover = true;
  });
  root.addEventListener("pointerleave", function(e) {
    if (!dragging) hover = false;
    wake();
  });
  root.setAttribute("tabindex", "0");   // so the keyboard can reach it, pause it and move it
  root.addEventListener("focusin", function() {
    var keyboard = true;
    try { keyboard = root.matches(":focus-visible"); } catch (err) {}
    focused = keyboard;
  });
  root.addEventListener("focusout", function() { focused = false; wake(); });

  /* ---- drag with a mouse, a pen or a finger ---- */
  function velocity() {
    if (samples.length < 2) return 0;
    var a = samples[0], b = samples[samples.length - 1];
    var dt = (b.t - a.t) / 1e3;
    return dt > 0 ? (b.x - a.x) / dt : 0;
  }
  root.addEventListener("pointerdown", function(e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    down = { id: e.pointerId, x: e.clientX, y: e.clientY, lastX: e.clientX, locked: false, type: e.pointerType };
    samples = [{ x: e.clientX, t: e.timeStamp }];
  });
  root.addEventListener("pointermove", function(e) {
    if (!down || e.pointerId !== down.id) return;
    var dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (!down.locked) {
      if (Math.abs(dx) > CONFIG.dragSlop && Math.abs(dx) > Math.abs(dy)) {
        down.locked = true;
        dragging = true;
        fling = 0;
        try { root.setPointerCapture(e.pointerId); } catch (err) {}
        root.classList.add("is-dragging");
        down.lastX = e.clientX;
        wake();
      } else {
        return;
      }
    }
    shift(e.clientX - down.lastX);
    down.lastX = e.clientX;
    samples.push({ x: e.clientX, t: e.timeStamp });
    while (samples.length > 2 && e.timeStamp - samples[0].t > 100) samples.shift();
  });
  function release(e) {
    if (!down || e.pointerId !== down.id) return;
    var was = down.locked;
    var v = was && e.type === "pointerup" ? velocity() : 0;
    down = null;
    if (!was) return;
    dragging = false;
    root.classList.remove("is-dragging");
    try { root.releasePointerCapture(e.pointerId); } catch (err) {}
    fling = reduce.matches ? 0 : Math.max(-CONFIG.maxFling, Math.min(CONFIG.maxFling, v));
    try { hover = e.pointerType !== "touch" && root.matches(":hover"); } catch (err) { hover = false; }
    wake();
  }
  root.addEventListener("pointerup", release);
  root.addEventListener("pointercancel", release);
  root.addEventListener("dragstart", function(e) { e.preventDefault(); });

  /* ---- trackpad sideways swipe (and shift + wheel) ---- */
  root.addEventListener("wheel", function(e) {
    var dx = e.deltaX, dy = e.deltaY;
    if (e.shiftKey && !dx) dx = dy;
    else if (Math.abs(dx) <= Math.abs(dy)) return;      // up and down scrolls the page as usual
    if (e.deltaMode === 1) dx *= 16;
    else if (e.deltaMode === 2) dx *= root.clientWidth;
    e.preventDefault();
    fling = 0;
    shift(-dx * CONFIG.wheelGain);
    wheelUntil = performance.now() + CONFIG.wheelIdleMs;
    wake();
  }, { passive: false });

  /* ---- keyboard: left and right arrows ---- */
  root.addEventListener("keydown", function(e) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    var sign = e.key === "ArrowRight" ? -1 : 1;           // arrow right brings the next tools in
    if (reduce.matches) { shift(sign * CONFIG.keyStep); return; }
    fling = sign * CONFIG.keyStep / CONFIG.inertiaSeconds;
    wake();
  });

  /* ---- housekeeping: sizes, visibility, reduced motion ---- */
  var rt = 0;
  function later() {
    clearTimeout(rt);
    rt = setTimeout(measure, 100);
  }
  window.addEventListener("resize", later);
  if ("ResizeObserver" in window) new ResizeObserver(later).observe(root);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function(en) {
      inView = en[0].isIntersecting;
      if (inView) wake();
    }).observe(root);
  }
  document.addEventListener("visibilitychange", function() { if (!document.hidden) wake(); });
  var onReduce = function() {
    if (reduce.matches) { fling = 0; gain = 0; }
    wake();
  };
  reduce.addEventListener ? reduce.addEventListener("change", onReduce) : reduce.addListener(onReduce);

  measure();
  if (reduce.matches) gain = 0;
  wake();
})();
