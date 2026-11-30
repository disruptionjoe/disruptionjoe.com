(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  document.querySelectorAll("[data-help-slider]").forEach(function (slider) {
    var track = slider.querySelector("[data-slider-track]");
    var cards = Array.from(slider.querySelectorAll("[data-slider-card]"));
    var count = slider.querySelector("[data-slider-count]");
    var previous = slider.querySelector("[data-slider-prev]");
    var next = slider.querySelector("[data-slider-next]");
    var currentIndex = 0;
    var frame;

    function cardLeft(card) {
      return card.offsetLeft - cards[0].offsetLeft;
    }

    function nearestIndex() {
      var target = track.scrollLeft;
      if (target <= 1) return 0;
      if (target >= track.scrollWidth - track.clientWidth - 2) return cards.length - 1;
      return cards.reduce(function (closest, card, index) {
        return Math.abs(cardLeft(card) - target) < Math.abs(cardLeft(cards[closest]) - target) ? index : closest;
      }, 0);
    }

    function update(index) {
      currentIndex = Math.max(0, Math.min(cards.length - 1, index));
      count.textContent = String(currentIndex + 1).padStart(2, "0") + " / " + String(cards.length).padStart(2, "0");
      previous.disabled = currentIndex === 0;
      next.disabled = currentIndex === cards.length - 1;
    }

    function goTo(index) {
      update(index);
      track.scrollTo({ left: cardLeft(cards[currentIndex]), behavior: reducedMotion.matches ? "auto" : "smooth" });
    }

    track.addEventListener("scroll", function () {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(function () { update(nearestIndex()); });
    }, { passive: true });
    track.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      goTo(currentIndex + (event.key === "ArrowRight" ? 1 : -1));
    });
    previous.addEventListener("click", function () { goTo(currentIndex - 1); });
    next.addEventListener("click", function () { goTo(currentIndex + 1); });
    update(0);
  });

  fetch("/assets/facilitation-playbook-data.json")
    .then(function (response) { return response.ok ? response.json() : Promise.reject(new Error("Playbook data unavailable")); })
    .then(function (data) {
      var counts = data && data.meta && data.meta.counts;
      if (!counts) return;
      document.querySelectorAll("[data-playbook-session-count]").forEach(function (node) { node.textContent = counts.sessions; });
      document.querySelectorAll("[data-playbook-play-count]").forEach(function (node) { node.textContent = counts.plays; });
    })
    .catch(function () {});
}());
