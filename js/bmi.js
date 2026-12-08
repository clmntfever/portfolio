(function() {
  var root = document.querySelector(".ba");
  if (!root) return;
  var btns = root.querySelectorAll(".seg__btn");
  var thumb = root.querySelector(".seg__thumb");
  function place(btn) {
    var seg = btn.parentNode;
    var x = btn.offsetLeft - (parseFloat(getComputedStyle(thumb).left) || 0);
    thumb.style.width = btn.offsetWidth + "px";
    thumb.style.transform = "translateX(" + x + "px)";
  }
  var vids = root.querySelectorAll("video");
  var ctl = root.querySelector(".ba__ctl");
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function showCtl(on) {
    if (ctl) ctl.hidden = !on;
  }
  function play(v) {
    var p = v.play();
    if (p && p.then) {
      p.then(function() {
        showCtl(false);
      }, function() {
        showCtl(true);
      });
    } else {
      showCtl(false);
    }
  }
  var armed = false;
  function sync(state) {
    vids.forEach(function(v) {
      var on = v.classList.contains("ba__img--" + state);
      if (!on) {
        v.pause();
        showCtl(false);
        return;
      }
      if (!armed) {
        return;
      }
      if (still) {
        v.pause();
        showCtl(true);
        return;
      }
      v.currentTime = 0;
      play(v);
    });
  }
  function arm() {
    if (armed) return;
    armed = true;
    vids.forEach(function(v) {
      v.preload = "auto";
      v.load();
    });
    sync(root.getAttribute("data-state"));
  }
  var trigger = document.getElementById("mm-h");
  if (trigger && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function(entries) {
      if (entries.some(function(e) {
        return e.isIntersecting;
      })) {
        io.disconnect();
        arm();
      }
    }, {
      rootMargin: "0px 0px 200px 0px"
    });
    io.observe(trigger);
  } else {
    arm();
  }
  if (ctl) ctl.addEventListener("click", function() {
    var v = root.querySelector("video.ba__img--" + root.getAttribute("data-state"));
    if (v) play(v);
  });
  vids.forEach(function(v) {
    v.addEventListener("error", function() {
      showCtl(false);
    }, true);
  });
  function set(state) {
    root.setAttribute("data-state", state);
    sync(state);
    btns.forEach(function(b) {
      var on = b.getAttribute("data-state") === state;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      if (on) place(b);
    });
  }
  btns.forEach(function(b) {
    b.addEventListener("click", function() {
      set(b.getAttribute("data-state"));
    });
  });
  var active = root.querySelector('.seg__btn[aria-pressed="true"]');
  if (active) place(active);
  sync(root.getAttribute("data-state"));
  window.addEventListener("resize", function() {
    var a = root.querySelector('.seg__btn[aria-pressed="true"]');
    if (a) place(a);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function() {
    var a = root.querySelector('.seg__btn[aria-pressed="true"]');
    if (a) place(a);
  });
})();

(function() {
  var root = document.querySelector("[data-mk]");
  if (!root) return;
  var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
  var thumb = root.querySelector(".seg__thumb");
  var view = root.querySelector(".mk__view");
  var panels = tabs.map(function(t) {
    return document.getElementById(t.getAttribute("aria-controls"));
  });
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var u = function() {
    return root.getBoundingClientRect().width / 740;
  };
  function place(tab) {
    var tr = tab.getBoundingClientRect(), hr = thumb.getBoundingClientRect(), tx = parseFloat((thumb.style.transform.match(/translateX\(([-\d.]+)px\)/) || [ 0, 0 ])[1]) || 0;
    thumb.style.width = tr.width + "px";
    thumb.style.transform = "translateX(" + (tr.left - (hr.left - tx)) + "px)";
  }
  function select(i, focus) {
    tabs.forEach(function(t, j) {
      var on = i === j;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      var p = panels[j];
      if (on) {
        p.hidden = false;
        if (!reduce.matches) {
          p.classList.add("is-in");
          void p.offsetWidth;
          p.classList.remove("is-in");
        }
      } else {
        p.hidden = true;
      }
    });
    view.scrollTop = 0;
    place(tabs[i]);
    if (focus) tabs[i].focus();
  }
  function preload(i) {
    var img = panels[i] && panels[i].querySelector('img[loading="lazy"]');
    if (img) img.loading = "eager";
  }
  tabs.forEach(function(t, i) {
    t.addEventListener("pointerenter", function() {
      preload(i);
    });
    t.addEventListener("focus", function() {
      preload(i);
    });
    t.addEventListener("click", function() {
      select(i);
    });
    t.addEventListener("keydown", function(e) {
      var n = null;
      if (e.key === "ArrowRight") n = (i + 1) % tabs.length; else if (e.key === "ArrowLeft") n = (i + tabs.length - 1) % tabs.length; else if (e.key === "Home") n = 0; else if (e.key === "End") n = tabs.length - 1;
      if (n !== null) {
        e.preventDefault();
        select(n, true);
      }
    });
  });
  function init() {
    place(root.querySelector('[aria-selected="true"]'));
  }
  init();
  window.addEventListener("resize", init);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(init);
})();

(function() {
  var img = document.querySelector(".pv__img");
  var ctl = document.querySelector(".pv__ctl");
  if (!img || !ctl) return;
  var anim = img.getAttribute("data-anim");
  var still = img.getAttribute("data-still");
  if (!anim) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var label = ctl.querySelector(".pv__ctl-t");
  var icons = {
    pause: ctl.querySelector("svg").innerHTML,
    play: '<path d="M4 2.5v9l7.5-4.5z"/>'
  };
  function set(playing) {
    img.src = playing ? anim : still;
    ctl.setAttribute("aria-pressed", playing ? "false" : "true");
    label.textContent = playing ? "Pause" : "Play";
    ctl.querySelector("svg").innerHTML = playing ? icons.pause : icons.play;
  }
  ctl.hidden = false;
  set(!reduce.matches);
  ctl.addEventListener("click", function() {
    set(img.src.indexOf(still) !== -1);
  });
})();