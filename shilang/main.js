document.addEventListener("DOMContentLoaded", () => {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);

  let node;

  while ((node = walker.nextNode())) {
    node.nodeValue = node.nodeValue.replace(
      /[0-9]/g,
      (num) => "۰۱۲۳۴۵۶۷۸۹"[num],
    );
  }
});
(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  var supportsObserver = "IntersectionObserver" in window;

  /* ---------- منوی موبایل ---------- */
  var nav = document.getElementById("nav");
  var menuToggle = document.querySelector(".menu-toggle");

  if (nav && menuToggle) {
    var setMenu = function (open) {
      nav.classList.toggle("is-open", open);
      menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
      menuToggle.setAttribute("aria-label", open ? "بستن منو" : "باز کردن منو");
      document.body.classList.toggle("no-scroll", open);
    };

    menuToggle.addEventListener("click", function () {
      setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
    });

    // با کلیک روی هر لینک منو بسته شود
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });

    // با Escape بسته شود
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open"))
        setMenu(false);
    });

    // وقتی عرض صفحه دسکتاپ شد، منو بسته شود
    var desktopQuery = window.matchMedia("(min-width: 981px)");
    desktopQuery.addEventListener("change", function (event) {
      if (event.matches) setMenu(false);
    });
  }

  /* ---------- ظاهر شدن نرم کارت‌ها ---------- */
  var revealItems = Array.prototype.slice.call(
    document.querySelectorAll(".reveal"),
  );

  if (prefersReducedMotion || !supportsObserver) {
    revealItems.forEach(function (item) {
      item.classList.add("in");
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0, rootMargin: "0px 0px -40px 0px" },
    );
    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  }
})();
