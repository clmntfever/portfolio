(function() {
  var root = document.querySelector("[data-dots]");
  if (!root) return;
  var cv = root.querySelector("canvas");
  var ctx = cv.getContext("2d");
  var css = getComputedStyle(root);
  var num = function(n) {
    return parseFloat(css.getPropertyValue(n));
  };
  var COLS = num("--cols"), ROWS = num("--rows"), SIZE = num("--size"), GAP = num("--gap");
  var COLOR = css.getPropertyValue("--dot").trim();
  var ALPHA = num("--dot-alpha");
  var desktop = matchMedia("(min-width: 1080px)");
  var RADIUS = 110, FORCE = 2.4, SPRING = .08, DAMP = .82;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var pitch = SIZE + GAP;
  var GW = COLS * pitch - GAP, GH = ROWS * pitch - GAP;
  var W = 0, H = 0, S = 1, offX = 0, offY = 0, dpr = 1, dots = [], pointer = null, running = false;
  for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) {
    dots.push({
      tx: c * pitch + SIZE / 2,
      ty: r * pitch + SIZE / 2,
      ox: 0,
      oy: 0,
      vx: 0,
      vy: 0
    });
  }
  function layout() {
    W = Math.round(root.getBoundingClientRect().width);
    var k = Math.max(1, W / 1440);
    S = 1440 / GW * k;
    H = 403 * k;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr);
    cv.height = Math.ceil(H * dpr);
    cv.style.width = W + "px";
    cv.style.height = H + "px";
    root.style.setProperty("--grid-h", H + "px");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    offX = 0;
    offY = -68 * k;
    kick();
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = COLOR;
    ctx.globalAlpha = ALPHA;
    var R = SIZE / 2 * S, moving = false, reach = RADIUS * S;
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i], x = d.tx * S + offX, y = d.ty * S + offY;
      if (x < -R - reach || x > W + R + reach) continue;
      if (pointer) {
        var dx = x + d.ox - pointer.x, dy = y + d.oy - pointer.y, dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < reach && dist > .1) {
          var f = (reach - dist) / reach;
          d.vx += dx / dist * f * FORCE;
          d.vy += dy / dist * f * FORCE;
        }
      }
      d.vx -= d.ox * SPRING;
      d.vy -= d.oy * SPRING;
      d.vx *= DAMP;
      d.vy *= DAMP;
      d.ox += d.vx;
      d.oy += d.vy;
      if (Math.abs(d.ox) + Math.abs(d.oy) > .05 || Math.abs(d.vx) + Math.abs(d.vy) > .05) moving = true; else {
        d.ox = 0;
        d.oy = 0;
      }
      ctx.beginPath();
      ctx.arc(x + d.ox, y + d.oy, R, 0, 6.2832);
      ctx.fill();
    }
    if (moving || pointer) requestAnimationFrame(draw); else running = false;
  }
  function kick() {
    if (!running && !document.hidden) {
      running = true;
      requestAnimationFrame(draw);
    }
  }
  if (!reduce && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    root.addEventListener("pointermove", function(e) {
      var b = cv.getBoundingClientRect();
      pointer = {
        x: e.clientX - b.left,
        y: e.clientY - b.top
      };
      kick();
    });
    root.addEventListener("pointerleave", function() {
      pointer = null;
      kick();
    });
  }
  if (desktop.addEventListener) desktop.addEventListener("change", layout);
  if ("ResizeObserver" in window) new ResizeObserver(layout).observe(root); else window.addEventListener("resize", layout);
  document.addEventListener("visibilitychange", function() {
    if (!document.hidden) kick();
  });
  layout();
})();