(function() {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var items = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window) || !items.length) return;
  window.__reveal = true;
  var io = new IntersectionObserver(function(entries) {
    entries.forEach(function(e) {
      if (e.isIntersecting) {
        e.target.classList.add("is-visible");
        io.unobserve(e.target);
      }
    });
  }, {
    threshold: .15,
    rootMargin: "0px 0px -5% 0px"
  });
  items.forEach(function(el) {
    io.observe(el);
  });
})();