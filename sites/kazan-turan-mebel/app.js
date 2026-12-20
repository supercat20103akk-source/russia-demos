(function () {
  "use strict";

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scroll progress bar & header shadow
  const progressBar = document.getElementById("scroll-progress");
  const header = document.getElementById("site-header");

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) {
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      progressBar.style.width = pct.toFixed(2) + "%";
    }
    if (header) {
      header.classList.toggle("is-scrolled", scrollTop > 12);
    }
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  // Mobile menu
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");

  function closeMobileMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", "false");
    mobileMenu.hidden = true;
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", function () {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isExpanded));
      mobileMenu.hidden = isExpanded;
    });

    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMobileMenu);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth >= 960) closeMobileMenu();
    });
  }

  // Subtle hero cursor glow (desktop only)
  const hero = document.getElementById("hero");
  const heroGlow = document.getElementById("hero-glow");
  if (hero && heroGlow && !prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    hero.addEventListener("pointermove", function (e) {
      const rect = hero.getBoundingClientRect();
      heroGlow.style.left = e.clientX - rect.left + "px";
      heroGlow.style.top = e.clientY - rect.top + "px";
      heroGlow.style.opacity = "1";
    });
    hero.addEventListener("pointerleave", function () {
      heroGlow.style.opacity = "0";
    });
  }

  // Staggered IntersectionObserver reveal with safe fallback
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else {
    const observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );
    revealEls.forEach(function (el) {
      observer.observe(el);
    });
    // Fallback so elements never stay hidden
    window.setTimeout(function () {
      revealEls.forEach(function (el) {
        el.classList.add("is-visible");
      });
    }, 1800);
  }

  // Active nav highlight on scroll
  const navLinks = Array.from(document.querySelectorAll(".site-nav a[href^='#']"));
  const sectionIds = navLinks.map(function (a) {
    return a.getAttribute("href").slice(1);
  });
  const sections = sectionIds
    .map(function (id) {
      return document.getElementById(id);
    })
    .filter(Boolean);

  if (sections.length && "IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach(function (sec) {
      navObserver.observe(sec);
    });
  }

  // Interactive review topic filters (real reviews only)
  const filterChips = Array.from(document.querySelectorAll(".filter-chip"));
  const reviewCards = Array.from(document.querySelectorAll(".review-card"));

  filterChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      const target = chip.getAttribute("data-filter");
      filterChips.forEach(function (c) {
        const active = c === chip;
        c.classList.toggle("is-active", active);
        c.setAttribute("aria-selected", String(active));
      });
      reviewCards.forEach(function (card) {
        const match = target === "all" || card.getAttribute("data-topic") === target;
        card.classList.toggle("is-filtered-out", !match);
        if (match) card.classList.add("is-visible");
      });
    });
  });

  // Toast & clipboard copy
  const toast = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.hidden = true;
    }, 2400);
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      return true;
    } catch (e) {
      return false;
    } finally {
      document.body.removeChild(ta);
    }
  }

  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const text = btn.getAttribute("data-copy");
      const label = btn.getAttribute("data-label") || "Скопировано";
      if (!text) return;

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard
          .writeText(text)
          .then(function () {
            showToast(label);
          })
          .catch(function () {
            if (fallbackCopy(text)) showToast(label);
          });
      } else if (fallbackCopy(text)) {
        showToast(label);
      }
    });
  });
})();
