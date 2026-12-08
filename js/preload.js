(function() {
  var conn = navigator.connection || {};
  if (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || "")) return;
  var MAX_PARALLEL = 2;
  var queue = [];
  var running = 0;
  var started = false;
  var scrollTimer = 0;
  function isPending(img) {
    return img.getAttribute("loading") === "lazy" && !img.complete && img.getClientRects().length > 0;
  }
  function buildQueue() {
    var viewBottom = window.scrollY + window.innerHeight;
    var below = [];
    var above = [];
    Array.prototype.forEach.call(document.querySelectorAll('img[loading="lazy"]'), function(img) {
      if (!isPending(img)) return;
      var top = img.getBoundingClientRect().top + window.scrollY;
      (top >= viewBottom - window.innerHeight ? below : above).push({
        img: img,
        top: top
      });
    });
    below.sort(function(a, b) {
      return a.top - b.top;
    });
    above.sort(function(a, b) {
      return b.top - a.top;
    });
    queue = below.concat(above).map(function(x) {
      return x.img;
    });
  }
  function next() {
    while (running < MAX_PARALLEL && queue.length) {
      var img = queue.shift();
      if (!isPending(img)) continue;
      running++;
      load(img);
    }
  }
  function load(img) {
    var finished = false;
    var done = function() {
      if (finished) return;
      finished = true;
      clearTimeout(guard);
      img.removeEventListener("load", done);
      img.removeEventListener("error", done);
      running--;
      next();
    };
    var guard = setTimeout(done, 8e3);
    img.addEventListener("load", done);
    img.addEventListener("error", done);
    img.loading = "eager";
  }
  function start() {
    if (started) return;
    started = true;
    buildQueue();
    next();
    window.addEventListener("scroll", function() {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(function() {
        buildQueue();
        next();
      }, 250);
    }, {
      passive: true
    });
  }
  function whenIdle() {
    if ("requestIdleCallback" in window) requestIdleCallback(start, {
      timeout: 2500
    }); else setTimeout(start, 1200);
  }
  if (document.readyState === "complete") whenIdle(); else window.addEventListener("load", whenIdle, {
    once: true
  });
})();