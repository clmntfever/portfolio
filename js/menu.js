(function() {
  var header = document.querySelector(".site-header");
  if (!header) return;
  var button = header.querySelector(".menu-button");
  var drawer = header.querySelector(".site-header__drawer");
  if (!button || !drawer) return;
  var desktop = window.matchMedia("(min-width: 1080px)");
  var REVEAL_UP = 380, IDLE_MS = 1200, NEAR_TOP = 80;
  var lastY = window.pageYOffset, ticking = false, THRESHOLD = 6, upDistance = 0, lastUpAt = 0;
  function keyboardFocusInHeader() {
    try {
      return !!header.querySelector(":focus-visible");
    } catch (e) {
      return header.contains(document.activeElement);
    }
  }
  var navLock = false, navLockTimer = 0;
  function releaseNavLock() {
    navLock = false;
  }
  function armNavLock(ms) {
    clearTimeout(navLockTimer);
    navLockTimer = setTimeout(releaseNavLock, ms);
  }
  document.addEventListener("click", function(e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var id = a.getAttribute("href").slice(1);
    if (!id || !document.getElementById(id)) return;
    navLock = true;
    upDistance = 0;
    header.classList.add("is-hidden");
    armNavLock(500);
  });
  function updateHeader() {
    ticking = false;
    var y = Math.max(0, window.pageYOffset), dy = y - lastY, now = Date.now();
    if (navLock) {
      armNavLock(180);
      lastY = y;
      upDistance = 0;
      if (y > NEAR_TOP) header.classList.add("is-hidden"); else header.classList.remove("is-hidden");
      return;
    }
    if (y <= NEAR_TOP || header.classList.contains("is-open") || keyboardFocusInHeader()) {
      header.classList.remove("is-hidden");
      upDistance = 0;
    } else if (dy > THRESHOLD) {
      header.classList.add("is-hidden");
      upDistance = 0;
    } else if (dy < -THRESHOLD) {
      if (now - lastUpAt > IDLE_MS) upDistance = 0;
      lastUpAt = now;
      upDistance += -dy;
      if (upDistance >= REVEAL_UP) header.classList.remove("is-hidden");
    } else {
      return;
    }
    lastY = y;
  }
  window.addEventListener("scroll", function() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateHeader);
    }
  }, {
    passive: true
  });
  document.addEventListener("keydown", function(e) {
    if (e.key === "Tab") header.classList.remove("is-hidden");
  });
  function setOpen(open, returnFocus) {
    header.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (!desktop.matches) {
      if ("inert" in drawer) drawer.inert = !open;
    }
    if (!open && returnFocus) button.focus();
  }
  function sync() {
    if (desktop.matches) {
      if ("inert" in drawer) drawer.inert = false;
      header.classList.remove("is-open");
      button.setAttribute("aria-expanded", "false");
    } else {
      setOpen(header.classList.contains("is-open"));
    }
  }
  button.addEventListener("click", function() {
    setOpen(!header.classList.contains("is-open"));
  });
  header.addEventListener("keydown", function(e) {
    if (e.key === "Escape" && header.classList.contains("is-open")) {
      setOpen(false, true);
    }
  });
  drawer.addEventListener("click", function(e) {
    if (e.target.closest("a")) setOpen(false);
  });
  document.addEventListener("click", function(e) {
    if (header.classList.contains("is-open") && !header.contains(e.target)) setOpen(false);
  });
  if (desktop.addEventListener) desktop.addEventListener("change", sync); else desktop.addListener(sync);
  sync();
})();