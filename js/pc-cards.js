(function() {
  "use strict";
  var cards = [].slice.call(document.querySelectorAll(".pc"));
  if (!cards.length) return;
  var mqRM = window.matchMedia("(prefers-reduced-motion: reduce)");
  function clamp(v, a, b) {
    return Math.min(b, Math.max(a, v));
  }
  if (!mqRM.matches) {
    var wide = function(card) {
      return card.offsetWidth >= 900;
    };
    var play = function(card) {
      if (!card.classList.contains("is-playing")) card.classList.add("is-playing");
    };
    cards.forEach(function(card) {
      card.addEventListener("animationend", function(e) {
        if (e.animationName === "chart-draw" || e.animationName === "chart-flows") card.classList.remove("is-playing");
      });
      card.addEventListener("pointerenter", function() {
        if (wide(card)) play(card);
      });
    });
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function(entries) {
        entries.forEach(function(e) {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          if (!wide(e.target)) play(e.target);
        });
      }, {
        threshold: .4
      });
      cards.forEach(function(c) {
        io.observe(c);
      });
    }
  }
  cards.forEach(function(card) {
    var wrap = card.querySelector(".pc__video");
    var openBtn = card.querySelector("[data-video-open]");
    if (!wrap || !openBtn) return;
    var v = wrap.querySelector("video");
    var line = wrap.querySelector(".pc__video-line i");
    var toggle = wrap.querySelector(".pc__video-toggle");
    var closeBtn = wrap.querySelector(".pc__video-close");
    var kind = "", frame = 0;
    function pickKind() {
      var w = card.offsetWidth;
      return w >= 900 ? "d" : w >= 600 ? "t" : "m";
    }
    function setPaused(p) {
      wrap.classList.toggle("is-paused", p);
      toggle.setAttribute("aria-label", v.ended ? "Replay video" : p ? "Play video" : "Pause video");
    }
    function progress() {
      var r = v.duration ? v.currentTime / v.duration : 0;
      line.style.transform = "scaleX(" + clamp(r, 0, 1).toFixed(4) + ")";
    }
    function tick() {
      progress();
      if (!v.paused && !v.ended) frame = requestAnimationFrame(tick);
    }
    function open() {
      kind = pickKind();
      v.poster = wrap.getAttribute("data-poster-" + kind) || "";
      v.src = wrap.getAttribute("data-src-" + kind);
      wrap.hidden = false;
      line.style.transform = "scaleX(0)";
      setPaused(true);
      if (!mqRM.matches) {
        var p = v.play();
        if (p && p.catch) p.catch(function() {
          setPaused(true);
        });
      }
      closeBtn.focus({
        preventScroll: true
      });
    }
    function close() {
      cancelAnimationFrame(frame);
      v.pause();
      v.removeAttribute("src");
      v.load();
      wrap.hidden = true;
      openBtn.focus({
        preventScroll: true
      });
    }
    v.addEventListener("play", function() {
      setPaused(false);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(tick);
    });
    v.addEventListener("pause", function() {
      setPaused(true);
      progress();
    });
    v.addEventListener("ended", function() {
      setPaused(true);
      progress();
    });
    v.addEventListener("loadedmetadata", progress);
    openBtn.addEventListener("click", open);
    closeBtn.addEventListener("click", close);
    toggle.addEventListener("click", function() {
      if (v.ended) v.currentTime = 0;
      if (v.paused || v.ended) {
        var p = v.play();
        if (p && p.catch) p.catch(function() {});
      } else {
        v.pause();
      }
    });
    wrap.addEventListener("keydown", function(e) {
      if (e.key === "Escape") {
        e.stopPropagation();
        close();
      }
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function(entries) {
        entries.forEach(function(e) {
          if (!e.isIntersecting && !wrap.hidden && !v.paused) v.pause();
        });
      }, {
        threshold: .25
      }).observe(card);
    }
    window.addEventListener("resize", function() {
      if (!wrap.hidden && pickKind() !== kind) close();
    });
  });
})();