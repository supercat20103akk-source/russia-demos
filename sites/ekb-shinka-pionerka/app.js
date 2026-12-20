(function () {
  "use strict";

  const scrollProgress = document.getElementById("scrollProgress");
  const siteHeader = document.getElementById("siteHeader");
  const hero = document.getElementById("hero");
  const heroGlow = document.getElementById("heroGlow");
  const toast = document.getElementById("toast");
  const toastText = document.getElementById("toastText");
  let toastTimer = null;

  // Scroll progress indicator + header state
  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    const ratio = Math.min(Math.max(scrollTop / maxScroll, 0), 1);

    if (scrollProgress) {
      scrollProgress.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", scrollTop > 24);
    }
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  window.addEventListener("resize", updateScrollUI, { passive: true });
  updateScrollUI();

  // Soft desktop cursor glow in hero
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (hero && heroGlow && !prefersReduced && window.matchMedia("(pointer: fine)").matches) {
    hero.addEventListener("mousemove", function (event) {
      const rect = hero.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      heroGlow.style.left = `${x}px`;
      heroGlow.style.top = `${y}px`;
    });
  }

  // Reveal on scroll with IntersectionObserver
  const revealNodes = document.querySelectorAll("[data-reveal]");
  if (revealNodes.length) {
    if (prefersReduced || !("IntersectionObserver" in window)) {
      revealNodes.forEach((node) => node.classList.add("is-visible"));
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
        { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
      );
      revealNodes.forEach((node) => observer.observe(node));
    }
  }

  // Toast helper
  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.hidden = false;
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  }

  // Copy buttons (phone & address)
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-9999px";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        resolve();
      } catch (err) {
        reject(err);
      } finally {
        document.body.removeChild(area);
      }
    });
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.getAttribute("data-copy") || "";
      const label = btn.getAttribute("data-copy-label") || "Скопировано";
      if (!value) return;
      copyText(value)
        .then(() => showToast(label))
        .catch(() => showToast("Не удалось скопировать"));
    });
  });

  // Review filter tabs
  const filterTabs = document.querySelectorAll(".filter-tab");
  const reviewCards = document.querySelectorAll(".review-card");

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.getAttribute("data-filter") || "all";

      filterTabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", active ? "true" : "false");
      });

      reviewCards.forEach((card) => {
        const cat = card.getAttribute("data-category");
        const visible = filter === "all" || cat === filter;
        card.classList.toggle("is-hidden", !visible);
        if (visible) {
          card.classList.add("is-visible");
        }
      });
    });
  });
})();
