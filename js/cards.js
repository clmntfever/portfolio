(function() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var cards = document.querySelectorAll(".project-card");
  if (!cards.length) return;
  var wide = function(card) {
    return card.offsetWidth >= 900;
  };
  function play(card) {
    if (card.classList.contains("is-playing")) return;
    card.classList.add("is-playing");
  }
  cards.forEach(function(card) {
    card.addEventListener("animationend", function(e) {
      if (e.animationName === "chart-draw" || e.animationName === "chart-flows") card.classList.remove("is-playing");
    });
    card.addEventListener("pointerenter", function() {
      if (wide(card)) play(card);
    });
  });
  if (!("IntersectionObserver" in window)) return;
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
})();