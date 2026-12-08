(function() {
  "use strict";
  var track = document.getElementById("work-track");
  var reel = document.getElementById("work-reel");
  var fill = document.getElementById("work-fill");
  if (!track || !reel || !fill) return;
  var cards = [].slice.call(reel.children);
  var n = cards.length;
  var mqRM = window.matchMedia("(prefers-reduced-motion: reduce)");
  var cur = 0, tgt = 0, raf = 0, M = {
    st: false,
    D: 1
  };
  var MIN = 41 / 131;
  function clamp(v, a, b) {
    return Math.min(b, Math.max(a, v));
  }
  function measure() {
    var vw = document.documentElement.clientWidth;
    var vh = window.innerHeight;
    var cw = cards[0].offsetWidth;
    var ch = cards[0].offsetHeight;
    var g = parseFloat(getComputedStyle(reel).columnGap) || 30;
    var x0 = (vw - cw) / 2;
    var x1 = x0 - (n - 1) * (cw + g);
    M.vw = vw;
    M.vh = vh;
    M.cw = cw;
    M.ch = ch;
    M.g = g;
    M.x0 = x0;
    M.x1 = x1;
    M.D = Math.max(1, x0 - x1);
    var need = ch + (vw >= 1200 ? 60 : 16) + 16 + 24;
    M.st = mqRM.matches || vh < need;
    document.body.classList.toggle("is-static", M.st);
    track.style.height = M.st ? "" : vh + M.D + "px";
  }
  function target() {
    return clamp(-track.getBoundingClientRect().top / M.D, 0, 1);
  }
  function draw(p) {
    var x = M.x0 + (M.x1 - M.x0) * p;
    reel.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0)";
    for (var k = 0; k < n; k++) {
      var cx = x + k * (M.cw + M.g) + M.cw / 2;
      var d = Math.min(1, Math.abs(cx - M.vw / 2) / (M.cw + M.g));
      cards[k].style.transform = "scale(" + (1 - .04 * d).toFixed(3) + ")";
      cards[k].style.opacity = (1 - .25 * d).toFixed(3);
    }
    fill.style.transform = "scaleX(" + (MIN + (1 - MIN) * p).toFixed(4) + ")";
  }
  function clearInline() {
    reel.style.transform = "";
    cards.forEach(function(c) {
      c.style.transform = "";
      c.style.opacity = "";
    });
    fill.style.transform = "";
  }
  function loop() {
    raf = 0;
    if (M.st) return;
    tgt = target();
    var d = tgt - cur;
    if (Math.abs(d) < 8e-5) {
      cur = tgt;
    } else {
      cur += d * .14;
    }
    draw(cur);
    if (cur !== tgt) raf = requestAnimationFrame(loop);
  }
  function req() {
    if (!raf && !M.st) raf = requestAnimationFrame(loop);
  }
  function init() {
    measure();
    if (M.st) {
      clearInline();
      return;
    }
    cur = target();
    draw(cur);
  }
  window.addEventListener("scroll", req, {
    passive: true
  });
  window.addEventListener("resize", function() {
    init();
    req();
  });
  if (mqRM.addEventListener) mqRM.addEventListener("change", function() {
    init();
    req();
  });
  window.addEventListener("load", function() {
    init();
    req();
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function() {
    init();
    req();
  });
  cards.forEach(function(c, k) {
    c.addEventListener("focusin", function() {
      if (M.st) return;
      var top = window.pageYOffset + track.getBoundingClientRect().top;
      var y = top + M.D * (k / (n - 1));
      if (Math.abs(window.pageYOffset - y) > 2) window.scrollTo(0, y);
    });
  });
  init();
})();