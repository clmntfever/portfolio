(function() {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  var hero = document.querySelector(".hero");
  var els = hero ? Array.prototype.slice.call(hero.querySelectorAll(".sticker")) : [];
  if (!hero || !els.length || reduce.matches) return;
  var FLEE_SPEED = 26;
  var FLEE_TAU = 2.6;
  var FLEE_DIST = 100;
  var WALL = 70;
  var GAP = 9;
  var SOFT = 14;
  var BLOCK_GAP = 6;
  var rand = function(a, b) {
    return a + Math.random() * (b - a);
  };
  var S = els.map(function(el) {
    return {
      el: el,
      on: false,
      w: 0,
      h: 0,
      bw: 0,
      bh: 0,
      hx: 0,
      hy: 0,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      tvx: 0,
      tvy: 0,
      next: 0,
      engaged: false,
      fx: 0,
      fy: 0,
      sx: 0,
      sy: 0,
      st: 0,
      head: rand(0, 6.2832),
      rp: rand(0, 6.28),
      rf: rand(.07, .13),
      ra: rand(1.6, 2.6)
    };
  });
  var pairs = [];
  var cursor = null;
  var B = {
    y0: 0,
    y1: 0,
    w: 0
  };
  var O = null;
  function retarget(s, now) {
    var a = s.tvx || s.tvy ? Math.atan2(s.tvy, s.tvx) + rand(-1.1, 1.1) : rand(0, 6.2832), v = rand(9, 18);
    s.tvx = Math.cos(a) * v;
    s.tvy = Math.sin(a) * v;
    s.next = now + rand(4, 9) * 1e3;
  }
  function measure() {
    var hr = hero.getBoundingClientRect();
    S.forEach(function(s) {
      s.el.style.translate = "none";
      s.el.style.rotate = "none";
      var visible = s.el.offsetParent !== null;
      s.on = visible;
      if (!visible) return;
      var r = s.el.getBoundingClientRect();
      s.w = r.width;
      s.h = r.height;
      s.bw = r.width - .35 * Math.max(0, r.width - s.el.offsetWidth);
      s.bh = r.height - .35 * Math.max(0, r.height - s.el.offsetHeight);
      s.hx = r.left - hr.left + r.width / 2;
      s.hy = r.top - hr.top + r.height / 2;
    });
    var top = 1e9, bot = 0;
    S.forEach(function(s) {
      if (s.on) {
        top = Math.min(top, s.hy - s.h / 2);
        bot = Math.max(bot, s.hy + s.h / 2);
      }
    });
    B.y0 = Math.max(0, top - 24);
    B.y1 = Math.max(hero.clientHeight, bot);
    B.w = hr.width;
    var t = hero.querySelector(".hero__title"), l = hero.querySelector(".hero__lead");
    if (t && l) {
      var a = t.getBoundingClientRect(), b = l.getBoundingClientRect();
      O = {
        l: Math.min(a.left, b.left) - hr.left,
        t: Math.min(a.top, b.top) - hr.top,
        r: Math.max(a.right, b.right) - hr.left,
        b: Math.max(a.bottom, b.bottom) - hr.top
      };
    } else {
      O = null;
    }
    pairs = [];
    for (var i = 0; i < S.length; i++) for (var j = i + 1; j < S.length; j++) {
      var p = S[i], q = S[j];
      if (!p.on || !q.on) continue;
      var gx = Math.abs(q.hx - p.hx) - (p.w + q.w) / 2, gy = Math.abs(q.hy - p.hy) - (p.h + q.h) / 2;
      pairs.push([ p, q, Math.min(GAP, Math.max(Math.max(gx, gy), 0)) ]);
    }
  }
  function ext(s) {
    return {
      l: O.l - s.bw / 2 - BLOCK_GAP,
      r: O.r + s.bw / 2 + BLOCK_GAP,
      t: O.t - s.bh / 2 - BLOCK_GAP,
      b: O.b + s.bh / 2 + BLOCK_GAP
    };
  }
  function blocks(s, dx, dy) {
    if (!O) return false;
    var E = ext(s), px = s.hx + s.x, py = s.hy + s.y;
    return !insideE(E, px, py) && insideE(E, px + dx, py + dy);
  }
  function insideE(E, px, py) {
    return px > E.l && px < E.r && py > E.t && py < E.b;
  }
  function step(dt, now) {
    var i, s;
    for (i = 0; i < S.length; i++) {
      s = S[i];
      if (!s.on) continue;
      var px = s.hx + s.x, py = s.hy + s.y;
      if (!s.engaged && cursor && fine.matches) {
        var bx = hero.getBoundingClientRect(), cx = cursor.x - bx.left, cy = cursor.y - bx.top;
        if (Math.abs(cx - px) <= s.w / 2 && Math.abs(cy - py) <= s.h / 2) {
          var ax = px - cx, ay = py - cy, al = Math.hypot(ax, ay);
          if (al < 1) {
            ax = 0;
            ay = -1;
            al = 1;
          }
          s.fx = ax / al;
          s.fy = ay / al;
          s.engaged = true;
          s.sx = px;
          s.sy = py;
          s.st = now;
        }
      } else if (s.engaged && (Math.hypot(px - s.sx, py - s.sy) >= FLEE_DIST || now - s.st > 9e3)) {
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
      var px0 = s.hx + s.x, py0 = s.hy + s.y;
      var lx = -s.w * .25, rx = B.w + s.w * .25, ty = B.y0 + s.h / 2, by = B.y1 - s.h / 2;
      var kk = 14 * dt;
      if (px0 - lx < WALL) {
        s.vx += (1 - (px0 - lx) / WALL) * kk;
        s.tvx = Math.abs(s.tvx);
      }
      if (rx - px0 < WALL) {
        s.vx -= (1 - (rx - px0) / WALL) * kk;
        s.tvx = -Math.abs(s.tvx);
      }
      if (py0 - ty < WALL) {
        s.vy += (1 - (py0 - ty) / WALL) * kk;
        s.tvy = Math.abs(s.tvy);
      }
      if (by - py0 < WALL) {
        s.vy -= (1 - (by - py0) / WALL) * kk;
        s.tvy = -Math.abs(s.tvy);
      }
      var E = O ? ext(s) : null, wasOut = true;
      if (E) {
        wasOut = !insideE(E, px0, py0);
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
      if (s.hx + s.x < lx) {
        s.x = lx - s.hx;
        s.vx = Math.abs(s.vx);
        s.tvx = Math.abs(s.tvx);
      }
      if (s.hx + s.x > rx) {
        s.x = rx - s.hx;
        s.vx = -Math.abs(s.vx);
        s.tvx = -Math.abs(s.tvx);
      }
      if (s.hy + s.y < ty) {
        s.y = ty - s.hy;
        s.vy = Math.abs(s.vy);
        s.tvy = Math.abs(s.tvy);
      }
      if (s.hy + s.y > by) {
        s.y = by - s.hy;
        s.vy = -Math.abs(s.vy);
        s.tvy = -Math.abs(s.tvy);
      }
      if (E && wasOut && insideE(E, s.hx + s.x, s.hy + s.y)) {
        if (!insideE(E, s.hx + s.x, s.hy + oy)) {
          s.y = oy;
          s.vy = -s.vy;
          s.tvy = -s.tvy;
        } else if (!insideE(E, s.hx + ox, s.hy + s.y)) {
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
  var last = 0, raf = 0, running = false;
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
    if (running) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }
  measure();
  var t0 = performance.now();
  S.forEach(function(s) {
    retarget(s, t0);
  });
  for (var w = 0; w < 30; w++) step(.016, t0);
  S.forEach(function(s) {
    s.vx = s.tvx;
    s.vy = s.tvy;
  });
  hero.addEventListener("pointermove", function(e) {
    cursor = e.pointerType && e.pointerType !== "mouse" ? null : {
      x: e.clientX,
      y: e.clientY
    };
  }, {
    passive: true
  });
  hero.addEventListener("pointerleave", function() {
    cursor = null;
  });
  var rt = 0;
  window.addEventListener("resize", function() {
    clearTimeout(rt);
    rt = setTimeout(measure, 120);
  });
  if ("ResizeObserver" in window) new ResizeObserver(function() {
    clearTimeout(rt);
    rt = setTimeout(measure, 120);
  }).observe(hero);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function(en) {
      en[0].isIntersecting ? start() : stop();
    }).observe(hero);
  } else {
    start();
  }
  document.addEventListener("visibilitychange", function() {
    document.hidden ? stop() : start();
  });
  reduce.addEventListener && reduce.addEventListener("change", function() {
    if (reduce.matches) {
      stop();
      S.forEach(function(s) {
        s.el.style.translate = "";
        s.el.style.rotate = "";
      });
    }
  });
})();