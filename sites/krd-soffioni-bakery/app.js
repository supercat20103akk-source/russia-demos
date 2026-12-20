(function () {
  "use strict";

  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scroll progress bar & header shadow
  var progressBar = document.getElementById("scrollProgress");
  var header = document.querySelector(".site-header");

  function updateScrollUI() {
    var scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

    if (progressBar) {
      progressBar.style.transform = "scaleX(" + progress.toFixed(4) + ")";
    }
    if (header) {
      header.classList.toggle("is-scrolled", scrollTop > 12);
    }
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  window.addEventListener("resize", updateScrollUI, { passive: true });
  updateScrollUI();

  // Reveal on scroll with IntersectionObserver + fallback
  var revealItems = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  function showAllReveals() {
    revealItems.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  if (prefersReduced || !("IntersectionObserver" in window)) {
    showAllReveals();
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );

    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });

    // Safety fallback for very short viewports / automated screenshots
    window.setTimeout(function () {
      revealItems.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 120) {
          el.classList.add("is-visible");
        }
      });
    }, 800);
  }

  // Active nav highlight on scroll
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".site-nav a[data-nav]"));
  var sections = navLinks
    .map(function (link) {
      return document.getElementById(link.getAttribute("data-nav"));
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var id = entry.target.id;
            navLinks.forEach(function (link) {
              link.classList.toggle("is-active", link.getAttribute("data-nav") === id);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach(function (sec) {
      navObserver.observe(sec);
    });
  }

  // Subtle cursor glow in hero (desktop only)
  var hero = document.getElementById("hero");
  var heroGlow = document.getElementById("heroGlow");
  var finePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  if (hero && heroGlow && finePointer && !prefersReduced) {
    hero.addEventListener("pointermove", function (event) {
      var rect = hero.getBoundingClientRect();
      var x = event.clientX - rect.left;
      var y = event.clientY - rect.top;
      heroGlow.style.left = x + "px";
      heroGlow.style.top = y + "px";
      hero.classList.add("has-pointer");
    });

    hero.addEventListener("pointerleave", function () {
      hero.classList.remove("has-pointer");
    });
  }

  // Filter real mentions from 2GIS reviews
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll(".filter-btn[data-filter]"));
  var mentionCards = Array.prototype.slice.call(document.querySelectorAll(".mention-card[data-category]"));

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var filter = btn.getAttribute("data-filter");

      filterButtons.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });

      mentionCards.forEach(function (card) {
        var matches = filter === "all" || card.getAttribute("data-category") === filter;
        card.classList.toggle("is-hidden", !matches);
        if (matches) {
          card.classList.add("is-visible");
        }
      });
    });
  });

  // Copy to clipboard + toast
  var toast = document.getElementById("toast");
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.hidden = true;
    }, 2600);
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
    } catch (e) {
      // ignore
    }
    document.body.removeChild(area);
  }

  var copyButtons = Array.prototype.slice.call(document.querySelectorAll("[data-copy]"));
  copyButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var value = btn.getAttribute("data-copy") || "";
      var label = btn.getAttribute("data-label") || "Скопировано";

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(
          function () {
            showToast(label);
          },
          function () {
            fallbackCopy(value);
            showToast(label);
          }
        );
      } else {
        fallbackCopy(value);
        showToast(label);
      }
    });
  });
})();
