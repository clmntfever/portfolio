(function() {
  var lists = document.querySelectorAll("[data-tabs]");
  if (!lists.length) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  lists.forEach(function(list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    var thumb = list.querySelector(".tabs__thumb");
    var panels = tabs.map(function(t) {
      return document.getElementById(t.getAttribute("aria-controls") || "");
    });
    function place(tab, instant) {
      if (!thumb) return;
      if (instant) thumb.style.transition = "none";
      thumb.style.top = tab.offsetTop + "px";
      thumb.style.height = tab.offsetHeight + "px";
      thumb.style.width = tab.offsetWidth + "px";
      thumb.style.transform = "translateX(" + tab.offsetLeft + "px)";
      if (instant) {
        void thumb.offsetWidth;
        thumb.style.transition = "";
      }
    }
    function select(i, focus) {
      tabs.forEach(function(t, j) {
        var on = i === j;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        var p = panels[j];
        if (!p) return;
        if (on) {
          p.hidden = false;
          if (!reduce.matches) {
            p.classList.remove("is-entering");
            void p.offsetWidth;
            p.classList.add("is-entering");
          }
        } else {
          p.hidden = true;
          p.classList.remove("is-entering");
        }
      });
      place(tabs[i]);
      if (focus) tabs[i].focus();
    }
    function warm(i) {
      var p = panels[i];
      if (!p) return;
      p.querySelectorAll('img[loading="lazy"]').forEach(function(im) {
        im.loading = "eager";
      });
    }
    function off(i) {
      return tabs[i].getAttribute("aria-disabled") === "true";
    }
    function step(i, d) {
      var k = i, c = tabs.length;
      do {
        k = (k + d + c) % c;
      } while (off(k) && k !== i);
      return k;
    }
    tabs.forEach(function(t, i) {
      t.addEventListener("pointerenter", function() {
        warm(i);
      });
      t.addEventListener("focus", function() {
        warm(i);
      });
      t.addEventListener("click", function() {
        if (!off(i)) select(i);
      });
      t.addEventListener("keydown", function(e) {
        var n = null, last = tabs.length - 1;
        if (e.key === "ArrowRight") n = step(i, 1); else if (e.key === "ArrowLeft") n = step(i, -1); else if (e.key === "Home") n = off(0) ? step(0, 1) : 0; else if (e.key === "End") n = off(last) ? step(last, -1) : last;
        if (n !== null) {
          e.preventDefault();
          select(n, true);
        }
      });
    });
    var start = tabs.findIndex(function(t) {
      return t.getAttribute("aria-selected") === "true";
    });
    function init() {
      place(tabs[Math.max(0, start)], true);
    }
    init();
    if ("ResizeObserver" in window) new ResizeObserver(function() {
      var cur = tabs.findIndex(function(t) {
        return t.getAttribute("aria-selected") === "true";
      });
      place(tabs[Math.max(0, cur)], true);
    }).observe(list);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(init);
  });
})();