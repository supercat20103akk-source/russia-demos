(function () {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Scroll progress indicator */
  const progressBar = document.getElementById("scroll-progress");
  function updateProgress() {
    if (!progressBar) return;
    const doc = document.documentElement;
    const maxScroll = doc.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    progressBar.style.transform = `scaleX(${ratio})`;
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress, { passive: true });
  updateProgress();

  /* 2. Reveal on scroll with fallback */
  const revealItems = Array.from(document.querySelectorAll("[data-reveal]"));
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );
    revealItems.forEach((el) => observer.observe(el));

    // Fallback so no section stays hidden on short/instant jumps
    window.setTimeout(() => {
      revealItems.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 120) {
          el.classList.add("is-visible");
        }
      });
    }, 600);
  }

  /* 3. Subtle cursor glow inside hero (desktop only) */
  const hero = document.getElementById("hero");
  if (hero && !reducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    hero.addEventListener("mousemove", (event) => {
      const rect = hero.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      hero.style.setProperty("--mx", `${x.toFixed(2)}%`);
      hero.style.setProperty("--my", `${y.toFixed(2)}%`);
    });
  }

  /* 4. Mobile menu toggle */
  const navToggle = document.querySelector(".nav-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!isOpen));
      mobileNav.hidden = isOpen;
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navToggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  /* 5. Active nav highlight */
  const navLinks = Array.from(document.querySelectorAll(".nav a[data-nav]"));
  if (navLinks.length && "IntersectionObserver" in window) {
    const sections = navLinks
      .map((link) => document.getElementById(link.dataset.nav))
      .filter(Boolean);

    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.dataset.nav === entry.target.id);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((section) => navObserver.observe(section));
  }

  /* 6. Toast helper */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  async function copyText(text, successLabel) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const helper = document.createElement("textarea");
        helper.value = text;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        document.body.removeChild(helper);
      }
      showToast(successLabel || "Скопировано");
    } catch {
      showToast("Не удалось скопировать");
    }
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      copyText(btn.dataset.copy, btn.dataset.copyLabel || "Скопировано");
    });
  });

  /* 7. Reviews topic filter */
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const reviewCards = Array.from(document.querySelectorAll(".review-card"));

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selected = button.dataset.filter;
      filterButtons.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });
      reviewCards.forEach((card) => {
        const match = selected === "all" || card.dataset.topic === selected;
        card.hidden = !match;
      });
    });
  });

  /* 8. Client-side request message composer */
  const intentButtons = Array.from(document.querySelectorAll(".intent-chip"));
  const noteInput = document.getElementById("request-note");
  const previewEl = document.getElementById("request-preview");
  const waBtn = document.getElementById("wa-send-btn");
  const copyRequestBtn = document.getElementById("copy-request-btn");

  let activeIntent = intentButtons[0]?.dataset.intent || "Подобрать готовый букет и уточнить стоимость";

  function buildMessage() {
    const note = noteInput ? noteInput.value.trim() : "";
    const base = `Здравствуйте! Подскажите, пожалуйста: ${activeIntent.charAt(0).toLowerCase() + activeIntent.slice(1)}.`;
    return note ? `${base} Пожелания: ${note}.` : base;
  }

  function updateRequestUI() {
    const msg = buildMessage();
    if (previewEl) previewEl.textContent = msg;
    if (waBtn) {
      waBtn.href = `https://wa.me/79302660303?text=${encodeURIComponent(msg)}`;
    }
  }

  intentButtons.forEach((button) => {
    button.addEventListener("click", () => {
      intentButtons.forEach((btn) => btn.classList.toggle("is-active", btn === button));
      activeIntent = button.dataset.intent || activeIntent;
      updateRequestUI();
    });
  });

  if (noteInput) {
    noteInput.addEventListener("input", updateRequestUI);
  }

  if (copyRequestBtn) {
    copyRequestBtn.addEventListener("click", () => {
      copyText(buildMessage(), "Текст обращения скопирован");
    });
  }

  updateRequestUI();
})();
