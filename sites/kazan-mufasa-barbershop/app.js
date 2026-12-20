(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scroll progress bar
  const progressBar = document.getElementById("scrollProgress");
  const updateProgress = () => {
    if (!progressBar) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
    progressBar.style.width = `${pct}%`;
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();

  // Mobile menu toggle
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      mobileNav.hidden = isOpen;
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  // Hero cursor spotlight (desktop fine pointer only)
  const hero = document.getElementById("hero");
  const spotlight = document.getElementById("heroSpotlight");
  if (hero && spotlight && !prefersReduced && window.matchMedia("(pointer: fine)").matches) {
    hero.addEventListener("mousemove", (event) => {
      const rect = hero.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      spotlight.style.setProperty("--mx", `${x.toFixed(1)}%`);
      spotlight.style.setProperty("--my", `${y.toFixed(1)}%`);
    });
  }

  // Staggered scroll-reveal with fallback
  const revealItems = Array.from(document.querySelectorAll(".reveal"));
  if (!prefersReduced && "IntersectionObserver" in window) {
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

    // Safety fallback so nothing stays hidden
    setTimeout(() => {
      revealItems.forEach((el) => el.classList.add("is-visible"));
    }, 1800);
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  // Active navigation link highlight
  const navLinks = Array.from(document.querySelectorAll("[data-nav-link]"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (sections.length && "IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((section) => navObserver.observe(section));
  }

  // Toast notifications
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  };

  // Copy to clipboard helper
  const copyText = async (text, successMsg) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const temp = document.createElement("textarea");
        temp.value = text;
        temp.setAttribute("readonly", "");
        temp.style.position = "fixed";
        temp.style.left = "-9999px";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }
      showToast(successMsg);
    } catch {
      showToast("Не удалось скопировать");
    }
  };

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.getAttribute("data-copy") || "";
      const msg = btn.getAttribute("data-toast-msg") || "Скопировано";
      if (value) copyText(value, msg);
    });
  });

  // Service filters & real booking list estimator
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const serviceRows = Array.from(document.querySelectorAll(".service-row"));
  const summaryEmpty = document.getElementById("summaryEmpty");
  const summaryList = document.getElementById("summaryList");
  const summaryTotal = document.getElementById("summaryTotal");
  const copySummaryBtn = document.getElementById("copySummaryBtn");
  const clearSummaryBtn = document.getElementById("clearSummaryBtn");

  const formatPrice = (num) => `${num.toLocaleString("ru-RU")} ₽`;

  const updateSummary = () => {
    const selected = serviceRows.filter((row) => {
      const input = row.querySelector("input[type='checkbox']");
      return input && input.checked;
    });

    serviceRows.forEach((row) => {
      const input = row.querySelector("input[type='checkbox']");
      row.classList.toggle("is-selected", Boolean(input && input.checked));
    });

    const total = selected.reduce((sum, row) => sum + Number(row.dataset.price || 0), 0);

    if (summaryTotal) summaryTotal.textContent = formatPrice(total);

    if (selected.length === 0) {
      if (summaryEmpty) summaryEmpty.hidden = false;
      if (summaryList) {
        summaryList.hidden = true;
        summaryList.innerHTML = "";
      }
      if (copySummaryBtn) copySummaryBtn.disabled = true;
      if (clearSummaryBtn) clearSummaryBtn.hidden = true;
      return;
    }

    if (summaryEmpty) summaryEmpty.hidden = true;
    if (summaryList) {
      summaryList.hidden = false;
      summaryList.innerHTML = "";
      selected.forEach((row) => {
        const li = document.createElement("li");
        const nameSpan = document.createElement("span");
        const priceSpan = document.createElement("span");
        nameSpan.textContent = row.dataset.name || "";
        priceSpan.textContent = formatPrice(Number(row.dataset.price || 0));
        li.append(nameSpan, priceSpan);
        summaryList.appendChild(li);
      });
    }
    if (copySummaryBtn) copySummaryBtn.disabled = false;
    if (clearSummaryBtn) clearSummaryBtn.hidden = false;
  };

  serviceRows.forEach((row) => {
    const input = row.querySelector("input[type='checkbox']");
    if (input) input.addEventListener("change", updateSummary);
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter || "all";
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      serviceRows.forEach((row) => {
        const cats = (row.dataset.category || "").split(/\s+/);
        row.hidden = filter !== "all" && !cats.includes(filter);
      });
    });
  });

  if (copySummaryBtn) {
    copySummaryBtn.addEventListener("click", () => {
      const selected = serviceRows.filter((row) => {
        const input = row.querySelector("input[type='checkbox']");
        return input && input.checked;
      });
      if (!selected.length) return;
      const lines = selected.map(
        (row) => `— ${row.dataset.name}: ${formatPrice(Number(row.dataset.price || 0))}`
      );
      const total = selected.reduce((sum, row) => sum + Number(row.dataset.price || 0), 0);
      const text = `Муфаса (Казань, ул. Декабристов, 183)\n${lines.join("\n")}\nИтого: ${formatPrice(total)}`;
      copyText(text, "Список услуг скопирован");
    });
  }

  if (clearSummaryBtn) {
    clearSummaryBtn.addEventListener("click", () => {
      serviceRows.forEach((row) => {
        const input = row.querySelector("input[type='checkbox']");
        if (input) input.checked = false;
      });
      updateSummary();
      showToast("Выбор очищен");
    });
  }

  updateSummary();
})();
