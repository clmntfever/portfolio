(function() {
  var wrap = document.getElementById("ai-table");
  var host = document.getElementById("ai-explorer");
  if (!wrap || !host) return;
  var uses = Array.prototype.map.call(wrap.querySelectorAll(".ait__use"), function(li) {
    return {
      n: +li.dataset.use,
      phase: li.dataset.phase,
      title: li.dataset.title,
      tool: li.dataset.tool,
      summary: li.dataset.summary,
      target: li.dataset.target,
      ai: li.querySelector(".ait__aitext").textContent.replace(/^What AI did:\s*/, ""),
      me: li.querySelector(".ait__metext").textContent.replace(/^What I decided or corrected by hand:\s*/, ""),
      gain: li.querySelector(".ait__gain").textContent.replace(/^→\s*/, "").replace(/^What I gained:\s*/, "")
    };
  });
  var phases = [];
  Array.prototype.forEach.call(wrap.querySelectorAll(".ait__phase"), function(p) {
    var label = p.querySelector(".ait__phlabel").textContent.replace(/^\s*\d+\s+/, "").trim();
    var name = label.charAt(0) + label.slice(1).toLowerCase();
    phases.push({
      id: p.dataset.phase,
      name: name,
      uses: uses.filter(function(u) {
        return u.phase === p.dataset.phase;
      })
    });
  });
  var mq = window.matchMedia("(min-width: 1080px)");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var state = {
    phase: "testing",
    use: 5
  };
  var uid = 0;
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function byId(n) {
    return uses.filter(function(u) {
      return u.n === n;
    })[0];
  }
  function phaseOf(id) {
    return phases.filter(function(p) {
      return p.id === id;
    })[0];
  }
  function learnLabel(u) {
    return "Learn more in " + phaseOf(u.phase).name;
  }
  function learn(u, cls) {
    var a = el("a", cls || "aie__learn", learnLabel(u));
    a.href = u.target;
    return a;
  }
  var toggle = el("button", "aie__toggle");
  toggle.type = "button";
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", "ai-table");
  toggle.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span></span>';
  var tlabel = toggle.querySelector("span");
  function setTable(open) {
    wrap.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    tlabel.textContent = open ? "Hide the table of all 10 uses" : "Open all 10 uses as a table";
  }
  toggle.addEventListener("click", function() {
    setTable(wrap.hidden);
  });
  function renderDesk() {
    var ph = phaseOf(state.phase), idx = ph.uses.map(function(u) {
      return u.n;
    }).indexOf(state.use);
    if (idx < 0) {
      idx = 0;
      state.use = ph.uses[0].n;
    }
    var u = ph.uses[idx], prev = ph.uses[idx - 1], next = ph.uses[idx + 1];
    var root = el("div", "aie__desk");
    var tabs = el("div", "aie__tabs");
    tabs.setAttribute("role", "tablist");
    tabs.setAttribute("aria-label", "Stages of the project");
    phases.forEach(function(p) {
      var b = el("button", "aie__tab");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.id = "aie-tab-" + p.id;
      b.setAttribute("aria-selected", String(p.id === state.phase));
      b.tabIndex = p.id === state.phase ? 0 : -1;
      b.setAttribute("aria-controls", "aie-panel");
      b.appendChild(document.createTextNode(p.name));
      b.appendChild(el("span", "", String(p.uses.length)));
      b.addEventListener("click", function() {
        state.phase = p.id;
        state.use = p.uses[0].n;
        build(true);
        document.getElementById("aie-tab-" + p.id).focus();
      });
      b.addEventListener("keydown", function(e) {
        var i = phases.indexOf(p), j = i;
        if (e.key === "ArrowRight") j = (i + 1) % phases.length; else if (e.key === "ArrowLeft") j = (i - 1 + phases.length) % phases.length; else if (e.key === "Home") j = 0; else if (e.key === "End") j = phases.length - 1; else return;
        e.preventDefault();
        state.phase = phases[j].id;
        state.use = phases[j].uses[0].n;
        build(true);
        document.getElementById("aie-tab-" + phases[j].id).focus();
      });
      tabs.appendChild(b);
    });
    root.appendChild(tabs);
    var stage = el("div", "aie__stage");
    stage.id = "aie-panel";
    stage.setAttribute("role", "tabpanel");
    stage.setAttribute("aria-labelledby", "aie-tab-" + state.phase);
    var stub = el("div", "aie__stub");
    stub.setAttribute("aria-hidden", "true");
    [ "v1", "h", "v2" ].forEach(function(k) {
      var i = el("i");
      i.dataset.k = k;
      stub.appendChild(i);
    });
    stage.appendChild(stub);
    var row = el("div", "aie__row");
    var ARROW = {
      "-1": "M10.5 3.5L5 9l5.5 5.5M5.5 9H15",
      1: "M7.5 3.5L13 9l-5.5 5.5M12.5 9H3"
    };
    function arrow(dir, target) {
      var b = el("button", "aie__arrow");
      b.type = "button";
      b.innerHTML = '<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true" focusable="false"><path d="' + ARROW[String(dir)] + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      b.setAttribute("aria-label", dir < 0 ? "Previous use" : "Next use");
      if (!target) b.setAttribute("aria-disabled", "true");
      b.addEventListener("click", function() {
        if (!target) return;
        go(target);
      });
      return b;
    }
    function go(target) {
      state.use = target.n;
      var f = build(true);
      if (f) f.focus();
    }
    function side(s, dir) {
      if (!s) {
        var e = el("div", "aie__side aie__side--empty");
        e.setAttribute("aria-hidden", "true");
        return e;
      }
      var d = el("button", "aie__side");
      d.type = "button";
      d.setAttribute("aria-label", (dir < 0 ? "Previous use" : "Next use") + ": " + String(s.n).padStart(2, "0") + ", " + s.title);
      var h = el("h3");
      h.appendChild(el("em", "", String(s.n).padStart(2, "0")));
      h.appendChild(document.createTextNode(" "));
      h.appendChild(el("span", "", s.title));
      d.appendChild(h);
      d.appendChild(el("p", "t", s.tool));
      d.appendChild(el("p", "s", s.summary));
      d.addEventListener("click", function() {
        go(s);
      });
      return d;
    }
    function cell(kind, a, sd) {
      var c = el("div", "aie__cell aie__cell--" + kind);
      if (kind === "prev") {
        c.appendChild(a);
        c.appendChild(sd);
      } else {
        c.appendChild(sd);
        c.appendChild(a);
      }
      return c;
    }
    row.appendChild(cell("prev", arrow(-1, prev), side(prev, -1)));
    var f = el("div", "aie__focus");
    var h = el("h3");
    h.tabIndex = -1;
    h.id = "aie-focus-title";
    h.appendChild(el("em", "", String(u.n).padStart(2, "0")));
    h.appendChild(document.createTextNode(" "));
    h.appendChild(el("span", "", u.title));
    f.appendChild(h);
    f.appendChild(el("p", "t", u.tool));
    f.appendChild(el("p", "s", u.summary));
    var foot = el("div", "aie__foot");
    foot.appendChild(learn(u));
    var cnt = el("span", "aie__count", idx + 1 + " of " + ph.uses.length);
    cnt.setAttribute("aria-live", "polite");
    foot.appendChild(cnt);
    f.appendChild(foot);
    row.appendChild(f);
    row.appendChild(cell("next", arrow(1, next), side(next, 1)));
    stage.appendChild(row);
    var tree = el("div", "aie__tree");
    [ [ "WHAT AI DID", u.ai, "leaf" ], [ "WHAT I DECIDED OR CORRECTED BY HAND", u.me, "leaf leaf--me" ], [ "WHAT I GAINED", u.gain, "leaf leaf--gain" ] ].forEach(function(c) {
      var l = el("div", c[2]), d = el("div");
      d.appendChild(el("small", "", c[0]));
      d.appendChild(el("p", "", c[1]));
      l.appendChild(d);
      tree.appendChild(l);
    });
    stage.appendChild(tree);
    root.appendChild(stage);
    return root;
  }
  function placeStub(root) {
    var tab = root.querySelector('.aie__tab[aria-selected="true"]'), stage = root.querySelector(".aie__stage"), stub = root.querySelector(".aie__stub"), focus = root.querySelector(".aie__focus");
    if (!tab || !stage || !focus) return;
    var s = stage.getBoundingClientRect(), t = tab.getBoundingClientRect(), f = focus.getBoundingClientRect();
    var tx = t.left + t.width / 2 - s.left, fx = f.left + f.width / 2 - s.left;
    var v1 = stub.querySelector('[data-k="v1"]'), hz = stub.querySelector('[data-k="h"]'), v2 = stub.querySelector('[data-k="v2"]');
    v1.style.cssText = "left:" + tx + "px;top:0;height:20px;border-left-width:2px";
    hz.style.cssText = "left:" + Math.min(tx, fx) + "px;top:20px;width:" + Math.abs(tx - fx) + "px;border-top-width:2px";
    v2.style.cssText = "left:" + fx + "px;top:20px;height:28px;border-left-width:2px";
  }
  function renderAcc() {
    var root = el("div", "aie__accwrap");
    var hint = el("p", "aie__hint");
    hint.appendChild(el("i"));
    hint.lastChild.setAttribute("aria-hidden", "true");
    hint.appendChild(el("span", "", "Tap a stage to open it. 10 uses in 6 stages."));
    root.appendChild(hint);
    var acc = el("div", "aie__acc");
    phases.forEach(function(p) {
      var open = p.id === state.phase, sid = "acc-s-" + p.id, pid = "acc-p-" + p.id;
      var st = el("div", "acc__stage");
      var b = el("button", "acc__sh");
      b.type = "button";
      b.id = sid;
      b.setAttribute("aria-expanded", String(open));
      b.setAttribute("aria-controls", pid);
      b.appendChild(el("b", "", p.name));
      b.appendChild(el("small", "", p.uses.length + (p.uses.length > 1 ? " uses" : " use")));
      var sg = el("i", "", open ? "−" : "+");
      sg.setAttribute("aria-hidden", "true");
      b.appendChild(sg);
      b.addEventListener("click", function() {
        state.phase = open ? "" : p.id;
        if (!open) state.use = p.uses[0].n;
        build(false);
        var nb = document.getElementById(sid);
        if (nb) nb.focus();
      });
      st.appendChild(b);
      var panel = el("div", "acc__panel");
      panel.id = pid;
      panel.setAttribute("role", "region");
      panel.setAttribute("aria-labelledby", sid);
      panel.hidden = !open;
      panel.style.cssText = "display:" + (open ? "flex" : "none") + ";flex-direction:column;gap:8px";
      p.uses.forEach(function(u) {
        var uo = open && u.n === state.use, uid2 = "acc-u-" + u.n, bid = "acc-b-" + u.n;
        var w = el("div", "acc__use" + (uo ? " is-open" : ""));
        var ub = el("button", "acc__uh");
        ub.type = "button";
        ub.id = uid2;
        ub.setAttribute("aria-expanded", String(uo));
        ub.setAttribute("aria-controls", bid);
        ub.appendChild(el("em", "", String(u.n).padStart(2, "0")));
        ub.appendChild(el("b", "", u.title));
        var us = el("i", "", uo ? "−" : "+");
        us.setAttribute("aria-hidden", "true");
        ub.appendChild(us);
        ub.addEventListener("click", function() {
          state.phase = p.id;
          state.use = uo ? 0 : u.n;
          build(false);
          var nb = document.getElementById(uid2);
          if (nb) nb.focus();
        });
        w.appendChild(ub);
        var body = el("div", "acc__body");
        body.id = bid;
        body.hidden = !uo;
        body.appendChild(el("p", "acc__tool", u.tool));
        body.appendChild(el("p", "acc__sum", u.summary));
        [ [ "WHAT AI DID", u.ai, "cardx" ], [ "WHAT I DECIDED OR CORRECTED BY HAND", u.me, "cardx cardx--me" ], [ "WHAT I GAINED", u.gain, "cardx cardx--gain" ] ].forEach(function(c) {
          var cd = el("div", c[2]);
          cd.appendChild(el("small", "", c[0]));
          cd.appendChild(el("p", "", c[1]));
          body.appendChild(cd);
        });
        body.appendChild(learn(u));
        w.appendChild(body);
        panel.appendChild(w);
      });
      st.appendChild(panel);
      acc.appendChild(st);
    });
    root.appendChild(acc);
    return root;
  }
  var firstBuild = true;
  function build(keepScroll) {
    host.textContent = "";
    var node = mq.matches ? renderDesk() : renderAcc();
    host.appendChild(node);
    host.appendChild(toggle);
    if (mq.matches) {
      placeStub(node);
    }
    host.hidden = false;
    if (firstBuild) {
      firstBuild = false;
      setTable(false);
    }
    return mq.matches ? document.getElementById("aie-focus-title") : null;
  }
  build();
  var rt;
  window.addEventListener("resize", function() {
    clearTimeout(rt);
    rt = setTimeout(function() {
      if (mq.matches) {
        var r = host.querySelector(".aie__desk");
        if (r) placeStub(r);
      }
    }, 100);
  });
  (mq.addEventListener ? mq.addEventListener.bind(mq, "change") : mq.addListener.bind(mq))(function() {
    build();
  });
  document.addEventListener("click", function(e) {
    var a = e.target.closest && e.target.closest("[data-ai-use]");
    if (!a) return;
    var u = byId(+a.getAttribute("data-ai-use"));
    if (!u) return;
    e.preventDefault();
    state.phase = u.phase;
    state.use = u.n;
    build();
    var sec = document.getElementById("ai-process");
    sec.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start"
    });
    var f = mq.matches ? document.getElementById("aie-focus-title") : document.getElementById("acc-u-" + u.n);
    if (f) setTimeout(function() {
      try {
        f.focus({
          preventScroll: true
        });
      } catch (x) {
        f.focus();
      }
    }, reduce ? 0 : 450);
  });
})();