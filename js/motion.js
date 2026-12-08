(function() {
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll("main img").forEach(function(img) {
    if (img.complete || img.classList.contains("reveal")) return;
    img.classList.add("img-fade");
    var show = function() {
      img.classList.add("is-loaded");
    };
    img.addEventListener("load", show, {
      once: true
    });
    img.addEventListener("error", show, {
      once: true
    });
    setTimeout(show, 4e3);
  });
  var bars = document.querySelectorAll(".vcols");
  if (!bars.length || !("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function(entries) {
    entries.forEach(function(e) {
      if (e.isIntersecting) {
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      }
    });
  }, {
    threshold: .4
  });
  bars.forEach(function(el) {
    el.classList.add("will-fill");
    io.observe(el);
  });
})();