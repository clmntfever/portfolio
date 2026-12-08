(function() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  var cards = document.querySelectorAll(".ai-card");
  if (!cards.length) return;
  var io = new IntersectionObserver(function(entries) {
    entries.forEach(function(e) {
      e.target.classList.toggle("is-off", !e.isIntersecting);
    });
  }, {
    rootMargin: "120px"
  });
  cards.forEach(function(c) {
    c.classList.add("is-off");
    io.observe(c);
  });
})();