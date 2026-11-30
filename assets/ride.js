(function () {
  "use strict";

  var DEFAULT_SLIDE_DELAY = 9000;
  var slides = Array.prototype.slice.call(document.querySelectorAll("[data-slide]"));
  if (!slides.length) return;

  var previous = document.querySelector("[data-previous]");
  var next = document.querySelector("[data-next]");
  var toggle = document.querySelector("[data-toggle]");
  var position = document.querySelector("[data-position]");
  var progress = document.querySelector("[data-progress]");
  var index = 0;
  var paused = false;
  var timer = 0;
  var BOOK_DELAY = 2800;
  var bookPages = Array.prototype.slice.call(document.querySelectorAll("[data-book-page]"));
  var bookIndex = 0;
  var bookTimer = 0;
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function renderBook(nextIndex) {
    bookIndex = nextIndex % bookPages.length;
    bookPages.forEach(function (page, pageIndex) {
      var active = reducedMotion.matches ? pageIndex === 0 || pageIndex === bookPages.length - 1 : pageIndex === bookIndex;
      page.classList.toggle("is-current", active);
      page.setAttribute("aria-hidden", String(!active));
    });
  }

  function scheduleBook() {
    window.clearTimeout(bookTimer);
    if (!bookPages.length || paused || document.hidden || reducedMotion.matches || slides[index].getAttribute("data-slide") !== "4") return;
    bookTimer = window.setTimeout(function () {
      renderBook(bookIndex + 1);
      scheduleBook();
    }, BOOK_DELAY);
  }

  // Keep the approved static fallback if data is unavailable.
  fetch("/assets/facilitation-playbook-data.json").then(function (response) {
    if (!response.ok) throw new Error("Playbook data unavailable");
    return response.json();
  }).then(function (data) {
    if (!Array.isArray(data.sessions) || !Array.isArray(data.plays)) return;
    document.querySelectorAll("[data-session-id]").forEach(function (label) {
      var session = data.sessions.find(function (item) { return item.id === label.getAttribute("data-session-id"); });
      if (session && typeof session.title === "string") label.textContent = session.title;
    });
    var counts = document.querySelector("[data-playbook-counts]");
    if (counts) counts.textContent = data.sessions.length + " sessions · " + data.plays.length + " plays";
  }).catch(function () { /* Data failure must not interrupt the ride. */ });

  function slideDelay() {
    var configured = Number(slides[index].getAttribute("data-slide-duration"));
    return Number.isFinite(configured) && configured >= DEFAULT_SLIDE_DELAY ? configured : DEFAULT_SLIDE_DELAY;
  }

  function render(nextIndex) {
    index = (nextIndex + slides.length) % slides.length;
    slides.forEach(function (slide, slideIndex) {
      var active = slideIndex === index;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
      slide.inert = !active;
      if (active) slide.scrollTop = 0;
    });
    if (position) position.textContent = (index + 1) + " / " + slides.length;
    if (progress) progress.style.width = (((index + 1) / slides.length) * 100) + "%";
    if (bookPages.length) renderBook(0);
  }

  function stopTimer() {
    window.clearTimeout(timer);
    timer = 0;
  }

  function schedule() {
    stopTimer();
    scheduleBook();
    if (paused || document.hidden) return;
    timer = window.setTimeout(function () {
      render(index + 1);
      schedule();
    }, slideDelay());
  }

  function move(change) {
    render(index + change);
    schedule();
  }

  function setPaused(nextPaused) {
    paused = nextPaused;
    document.body.classList.toggle("is-paused", paused);
    if (toggle) {
      toggle.textContent = paused ? "Play" : "Pause";
      toggle.setAttribute("aria-pressed", String(paused));
    }
    schedule();
  }

  function hydratePlaybook() {
    var book = document.querySelector("[data-playbook-book]");
    if (!book || typeof window.fetch !== "function") return;
    window.fetch("/assets/facilitation-playbook-data.json", { credentials: "same-origin" })
      .then(function (response) {
        if (!response.ok) throw new Error("Playbook data unavailable");
        return response.json();
      })
      .then(function (data) {
        var sessions = {};
        (data.sessions || []).forEach(function (session) { sessions[session.id] = session.title; });
        book.querySelectorAll("[data-session-id]").forEach(function (node) {
          var title = sessions[node.getAttribute("data-session-id")];
          if (title) node.textContent = title;
        });
        book.querySelectorAll("[data-count]").forEach(function (node) {
          var key = node.getAttribute("data-count");
          var count = data.meta && data.meta.counts ? data.meta.counts[key] : 0;
          if (Number.isFinite(Number(count)) && Number(count) > 0) node.textContent = count + " " + key;
        });
      })
      .catch(function () { /* The matching static fallback stays visible. */ });
  }

  if (previous) previous.addEventListener("click", function () { move(-1); });
  if (next) next.addEventListener("click", function () { move(1); });
  if (toggle) toggle.addEventListener("click", function () { setPaused(!paused); });

  document.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
    if (event.key === " " || event.key === "Spacebar") {
      event.preventDefault();
      setPaused(!paused);
    }
  });

  document.addEventListener("visibilitychange", schedule);
  hydratePlaybook();
  render(0);
  schedule();
})();
