(function() {
  var svg = document.querySelector(".ingest");
  if (!svg) return;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  var SPEED = .7, k = 1 / SPEED;
  function rnd(a, b) {
    return a + Math.random() * (b - a);
  }
  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }
  function sm(x) {
    x = clamp(x, 0, 1);
    return x * x * (3 - 2 * x);
  }
  var tiles = Array.prototype.slice.call(svg.querySelectorAll(".tile"));
  var dots = Array.prototype.slice.call(svg.querySelectorAll(".dot")).sort(function(a, b) {
    return a.dataset.i - b.dataset.i;
  });
  var card = svg.querySelector(".card");
  var core = svg.querySelector(".core");
  if (!tiles.length || !card || !core) return;
  var BLOCK = {
    x0: +core.dataset.x0,
    y0: +core.dataset.y0,
    y1: +core.dataset.y1
  };
  var clock = 0, last = performance.now(), vis = false, raf = 0, count = 0, lastFx = -999;
  var items = tiles.map(function(t) {
    var cx = +t.dataset.cx, cy = +t.dataset.cy, w = +t.dataset.w, big = w > 40;
    var tx = BLOCK.x0 - 16 + rnd(-3, 3);
    var ty = clamp(cy * .6 + 295 * .4 + rnd(-22, 22), BLOCK.y0 + 24, BLOCK.y1 - 24);
    var dist = Math.hypot(tx - cx, ty - cy);
    return {
      el: t,
      dx: tx - cx,
      dy: ty - cy,
      dur: (4400 + dist * 5) * (big ? 1.35 : 1),
      off: rnd(0, 6e3),
      n: -1,
      fired: false,
      depth: big ? .82 : 1
    };
  });
  dots.forEach(function(d) {
    d.style.opacity = .38;
  });
  var canAnimate = typeof card.animate === "function";
  function pulse() {
    if (!canAnimate || clock - lastFx < 170) return;
    lastFx = clock;
    card.animate([ {
      transform: "scale(1)"
    }, {
      transform: "scale(1.008)"
    }, {
      transform: "scale(1)"
    } ], {
      duration: 420 * k,
      easing: "ease-out"
    });
  }
  function wave() {
    if (!canAnimate) return;
    dots.forEach(function(d, q) {
      d.animate([ {
        opacity: .35,
        transform: "scale(.92)"
      }, {
        opacity: 1,
        transform: "scale(1.1)"
      }, {
        opacity: .35,
        transform: "scale(.92)"
      } ], {
        duration: 1e3 * k,
        delay: q * 150 * k,
        easing: "ease-in-out"
      });
    });
  }
  function absorb() {
    count++;
    pulse();
    if (count % 4 === 0) wave();
  }
  function frame(now) {
    raf = 0;
    var dt = Math.min(64, now - last);
    last = now;
    clock += dt * SPEED;
    items.forEach(function(it) {
      var ph = (clock + it.off) / it.dur, n = Math.floor(ph), u = ph - n;
      if (n !== it.n) {
        it.n = n;
        it.fired = false;
      }
      var p = u * u * (1.4 - .4 * u);
      var s = 1 - .6 * Math.pow(p, 1.1);
      var op = Math.min(u / .12, 1) * (1 - sm((u - .5) / .36)) * it.depth;
      if (u > .84 && !it.fired) {
        it.fired = true;
        absorb();
      }
      it.el.style.transform = "translate(" + (it.dx * p).toFixed(2) + "px," + (it.dy * p).toFixed(2) + "px) scale(" + s.toFixed(3) + ")";
      it.el.style.opacity = op.toFixed(3);
    });
    if (vis) raf = requestAnimationFrame(frame);
  }
  function start() {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function(e) {
      vis = e[0].isIntersecting;
      if (vis) start();
    }, {
      rootMargin: "80px"
    }).observe(svg);
  } else {
    vis = true;
    start();
  }
})();