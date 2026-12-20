(() => {
  "use strict";

  const SERVICES = [
    {
      id: "ac-refill",
      name: "Заправка системы кондиционирования автомобиля",
      price: "от 2 000 ₽",
      amount: 2000,
      category: "climate",
      categoryLabel: "Кондиционирование",
    },
    {
      id: "comp-diag",
      name: "Компьютерная диагностика",
      price: "от 1 000 ₽",
      amount: 1000,
      category: "diag",
      categoryLabel: "Диагностика и охлаждение",
    },
    {
      id: "ac-diag",
      name: "Диагностика системы кондиционирования авто",
      price: "от 1 000 ₽",
      amount: 1000,
      category: "climate",
      categoryLabel: "Кондиционирование",
    },
    {
      id: "leak-search",
      name: "Поиск утечек хладагента",
      price: "от 1 500 ₽",
      amount: 1500,
      category: "climate",
      categoryLabel: "Кондиционирование",
    },
    {
      id: "antibacterial",
      name: "Антибактериальная очистка системы кондиционирования",
      price: "от 2 000 ₽",
      amount: 2000,
      category: "climate",
      categoryLabel: "Кондиционирование",
    },
    {
      id: "oring-replace",
      name: "Замена уплотнительных колец системы кондиционирования",
      price: "от 2 000 ₽",
      amount: 2000,
      category: "climate",
      categoryLabel: "Кондиционирование",
    },
    {
      id: "vag-adaptation",
      name: "Адаптация сервоприводов заслонок климатической системы VAG",
      price: "от 1 500 ₽",
      amount: 1500,
      category: "climate",
      categoryLabel: "Кондиционирование",
    },
    {
      id: "radiator-replace",
      name: "Замена радиатора системы охлаждения",
      price: "от 5 000 ₽",
      amount: 5000,
      category: "diag",
      categoryLabel: "Диагностика и охлаждение",
    },
    {
      id: "interior-clean",
      name: "Химчистка салона авто",
      price: "от 6 000 ₽",
      amount: 6000,
      category: "interior",
      categoryLabel: "Салон",
    },
    {
      id: "soundproofing",
      name: "Виброшумоизоляция салона авто",
      price: "от 5 000 ₽",
      amount: 5000,
      category: "interior",
      categoryLabel: "Салон",
    },
  ];

  const WA_BASE = "https://wa.me/79114606006";
  let activeFilter = "all";
  const selectedIds = new Set();

  const servicesGrid = document.getElementById("servicesGrid");
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const estimateCount = document.getElementById("estimateCount");
  const estimateList = document.getElementById("estimateList");
  const estimateTotal = document.getElementById("estimateTotal");
  const estimateWaBtn = document.getElementById("estimateWaBtn");
  const copyEstimateBtn = document.getElementById("copyEstimateBtn");
  const clearEstimateBtn = document.getElementById("clearEstimateBtn");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  function formatRub(value) {
    return `${new Intl.NumberFormat("ru-RU").format(value)} ₽`;
  }

  async function copyText(text, successMessage) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      showToast(successMessage || "Скопировано");
    } catch {
      showToast("Не удалось скопировать");
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderServices() {
    if (!servicesGrid) return;
    const filtered =
      activeFilter === "all"
        ? SERVICES
        : SERVICES.filter((item) => item.category === activeFilter);

    servicesGrid.innerHTML = filtered
      .map((item) => {
        const isAdded = selectedIds.has(item.id);
        return `
          <article class="service-item ${isAdded ? "is-selected" : ""}">
            <div class="service-item__info">
              <span class="service-item__cat">${escapeHtml(item.categoryLabel)}</span>
              <h3 class="service-item__name">${escapeHtml(item.name)}</h3>
            </div>
            <div class="service-item__right">
              <span class="service-item__price num">${escapeHtml(item.price)}</span>
              <button
                class="toggle-btn ${isAdded ? "is-added" : ""}"
                type="button"
                data-service-id="${escapeHtml(item.id)}"
                aria-pressed="${isAdded ? "true" : "false"}"
              >
                ${isAdded ? "В смете" : "В смету"}
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function buildEstimateSummaryText(selectedItems, total) {
    if (!selectedItems.length) {
      return "Здравствуйте! Хочу уточнить стоимость и записаться в FreezeАвто39.";
    }
    const lines = selectedItems.map((item) => `• ${item.name} (${item.price})`);
    return `Здравствуйте! Интересуют услуги в FreezeАвто39:\n${lines.join("\n")}\nОриентировочно: от ${formatRub(total)}`;
  }

  function renderEstimate() {
    const selectedItems = SERVICES.filter((item) => selectedIds.has(item.id));
    const total = selectedItems.reduce((sum, item) => sum + item.amount, 0);

    if (estimateCount) {
      estimateCount.textContent = String(selectedItems.length);
    }

    if (estimateTotal) {
      estimateTotal.textContent = selectedItems.length ? `от ${formatRub(total)}` : "0 ₽";
    }

    if (estimateList) {
      if (!selectedItems.length) {
        estimateList.innerHTML =
          '<p class="estimate-empty">Нажмите «В смету» рядом с нужными услугами, чтобы посчитать ориентировочную сумму и отправить список мастеру.</p>';
      } else {
        estimateList.innerHTML = selectedItems
          .map(
            (item) => `
            <div class="estimate-row">
              <span class="estimate-row__name">${escapeHtml(item.name)}</span>
              <div class="estimate-row__side">
                <span class="estimate-row__price num">${escapeHtml(item.price)}</span>
                <button
                  class="estimate-row__remove"
                  type="button"
                  data-remove-id="${escapeHtml(item.id)}"
                  aria-label="Убрать услугу: ${escapeHtml(item.name)}"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
                    <path d="M18 6 6 18"></path>
                    <path d="m6 6 12 12"></path>
                  </svg>
                </button>
              </div>
            </div>
          `
          )
          .join("");
      }
    }

    if (estimateWaBtn) {
      const msg = buildEstimateSummaryText(selectedItems, total);
      estimateWaBtn.href = `${WA_BASE}?text=${encodeURIComponent(msg)}`;
    }
  }

  if (servicesGrid) {
    servicesGrid.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-service-id]");
      if (!btn) return;
      const id = btn.getAttribute("data-service-id");
      if (!id) return;
      if (selectedIds.has(id)) {
        selectedIds.delete(id);
        showToast("Услуга убрана из сметы");
      } else {
        selectedIds.add(id);
        showToast("Добавлено в смету");
      }
      renderServices();
      renderEstimate();
    });
  }

  if (estimateList) {
    estimateList.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-remove-id]");
      if (!btn) return;
      const id = btn.getAttribute("data-remove-id");
      if (!id) return;
      selectedIds.delete(id);
      renderServices();
      renderEstimate();
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.getAttribute("data-filter") || "all";
      filterButtons.forEach((other) => {
        const active = other === btn;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-selected", active ? "true" : "false");
      });
      renderServices();
    });
  });

  if (copyEstimateBtn) {
    copyEstimateBtn.addEventListener("click", () => {
      const selectedItems = SERVICES.filter((item) => selectedIds.has(item.id));
      const total = selectedItems.reduce((sum, item) => sum + item.amount, 0);
      if (!selectedItems.length) {
        showToast("Сначала выберите хотя бы одну услугу");
        return;
      }
      copyText(buildEstimateSummaryText(selectedItems, total), "Список услуг скопирован");
    });
  }

  if (clearEstimateBtn) {
    clearEstimateBtn.addEventListener("click", () => {
      if (!selectedIds.size) return;
      selectedIds.clear();
      renderServices();
      renderEstimate();
      showToast("Смета очищена");
    });
  }

  // Copy buttons
  document.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-copy]");
    if (!btn) return;
    const text = btn.getAttribute("data-copy");
    const label = btn.getAttribute("data-copy-label") || "Скопировано";
    if (text) copyText(text, label);
  });

  // Mobile menu
  const burgerBtn = document.getElementById("burgerBtn");
  const mobileMenu = document.getElementById("mobileMenu");
  if (burgerBtn && mobileMenu) {
    burgerBtn.addEventListener("click", () => {
      const isOpen = !mobileMenu.hidden;
      mobileMenu.hidden = isOpen;
      burgerBtn.setAttribute("aria-expanded", String(!isOpen));
    });

    mobileMenu.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        mobileMenu.hidden = true;
        burgerBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Scroll progress bar
  const scrollProgress = document.getElementById("scrollProgress");
  function updateScrollProgress() {
    if (!scrollProgress) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight =
      document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    scrollProgress.style.width = `${pct}%`;
  }
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  updateScrollProgress();

  // Active nav highlighting
  const navLinks = Array.from(document.querySelectorAll("[data-nav]"));
  const sections = navLinks
    .map((link) => document.getElementById(link.getAttribute("data-nav")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("data-nav") === id);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0.01 }
    );
    sections.forEach((section) => navObserver.observe(section));
  }

  // Reveal on scroll with fallback
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if (
    !("IntersectionObserver" in window) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = Number(entry.target.getAttribute("data-delay") || 0);
          window.setTimeout(() => {
            entry.target.classList.add("is-visible");
          }, delay);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

    // Safety fallback so nothing ever stays invisible
    window.setTimeout(() => {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }, 1800);
  }

  // Subtle hero cursor glow on desktop
  const hero = document.getElementById("hero");
  const heroGlow = document.getElementById("heroGlow");
  if (
    hero &&
    heroGlow &&
    window.matchMedia("(pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    hero.addEventListener("pointermove", (event) => {
      const rect = hero.getBoundingClientRect();
      heroGlow.style.left = `${event.clientX - rect.left}px`;
      heroGlow.style.top = `${event.clientY - rect.top}px`;
      heroGlow.style.opacity = "1";
    });
    hero.addEventListener("pointerleave", () => {
      heroGlow.style.opacity = "0";
    });
  }

  // Init
  renderServices();
  renderEstimate();
})();
