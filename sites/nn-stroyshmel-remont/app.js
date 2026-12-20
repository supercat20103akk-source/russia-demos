(() => {
  const DATA = {
    name: "СтройШмель",
    city: "Нижний Новгород",
    phone: "+7 (920) 008-94-57",
    phoneRaw: "+79200089457",
    vkUrl: "https://vk.ru/stroyshmel",
    hours: "Ежедневно с 08:00 до 20:00",
    sourceUrl: "https://2gis.ru/n_novgorod/firm/70000001120170472",
    services: [
      { id: "demontazh", name: "Демонтаж", price: null, category: "prep", categoryLabel: "Подготовка и замер" },
      { id: "steny", name: "Отделка стен", price: null, category: "finish", categoryLabel: "Отделка и санузлы" },
      { id: "poly", name: "Полы", price: null, category: "finish", categoryLabel: "Отделка и санузлы" },
      { id: "sanuzly", name: "Ремонт санузлов", price: null, category: "finish", categoryLabel: "Отделка и санузлы" },
      { id: "kosmeticheskiy", name: "Косметический ремонт", price: null, category: "full", categoryLabel: "Ремонт целиком" },
      { id: "kapitalnyy", name: "Капитальный ремонт квартир, домов и таунхаусов", price: null, category: "full", categoryLabel: "Ремонт целиком" },
      { id: "zamery", name: "Замеры", price: "Бесплатно", category: "prep", categoryLabel: "Подготовка и замер" }
    ],
    reviews: [
      {
        topic: "Ремонт ванной и санузла под ключ",
        text: "Заказчики хвалят качественный ремонт ванных комнат и санузлов, аккуратные запилы углов плитки, а также комплексный подход под ключ с установкой потолков и дверей раньше срока."
      },
      {
        topic: "Укладка керамогранита",
        text: "Отмечают аккуратную укладку керамогранита на кухне и в прихожей, точное соблюдение сроков и прозрачные расчёты без скрытых доплат."
      },
      {
        topic: "Ремонт квартиры",
        text: "Клиенты довольны качеством и аккуратностью ремонта квартиры, выполненного в оговорённые сроки."
      }
    ]
  };

  const state = {
    filter: "all",
    query: "",
    selected: new Set(["zamery"]),
    activeReview: 0
  };

  const el = {
    scrollProgress: document.getElementById("scrollProgress"),
    hero: document.getElementById("hero"),
    heroGlow: document.getElementById("heroGlow"),
    menuToggle: document.getElementById("menuToggle"),
    mobileMenu: document.getElementById("mobileMenu"),
    serviceSearch: document.getElementById("serviceSearch"),
    searchClear: document.getElementById("searchClear"),
    filterChips: Array.from(document.querySelectorAll(".chip[data-filter]")),
    servicesCount: document.getElementById("servicesCount"),
    selectedInlineCount: document.getElementById("selectedInlineCount"),
    dockCount: document.getElementById("dockCount"),
    servicesList: document.getElementById("servicesList"),
    servicesEmpty: document.getElementById("servicesEmpty"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    briefChecklist: document.getElementById("briefChecklist"),
    briefPreview: document.getElementById("briefPreview"),
    copyBriefBtn: document.getElementById("copyBriefBtn"),
    clearBriefBtn: document.getElementById("clearBriefBtn"),
    reviewsTabs: document.getElementById("reviewsTabs"),
    reviewCard: document.getElementById("reviewCard"),
    reviewCounter: document.getElementById("reviewCounter"),
    reviewTopic: document.getElementById("reviewTopic"),
    reviewText: document.getElementById("reviewText"),
    prevReviewBtn: document.getElementById("prevReviewBtn"),
    nextReviewBtn: document.getElementById("nextReviewBtn"),
    toast: document.getElementById("toast"),
    toastText: document.getElementById("toastText")
  };

  let toastTimer = null;

  function showToast(message) {
    if (!el.toast || !el.toastText) return;
    el.toastText.textContent = message;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
    }, 2400);
  }

  async function copyText(text, successMessage) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMessage);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        showToast(successMessage);
      } finally {
        area.remove();
      }
    }
  }

  function formatPrice(price) {
    return price ? price : "Уточняйте по телефону";
  }

  function getFilteredServices() {
    const q = state.query.trim().toLowerCase();
    return DATA.services.filter((item) => {
      const matchCategory = state.filter === "all" || item.category === state.filter;
      const matchQuery = !q || item.name.toLowerCase().includes(q) || item.categoryLabel.toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });
  }

  function renderServices() {
    const items = getFilteredServices();
    el.servicesCount.textContent = `Показано: ${items.length} из ${DATA.services.length}`;
    el.servicesEmpty.hidden = items.length > 0;

    el.servicesList.innerHTML = items.map((item) => {
      const originalIndex = DATA.services.findIndex((s) => s.id === item.id) + 1;
      const num = String(originalIndex).padStart(2, "0");
      const isSelected = state.selected.has(item.id);
      const priceLabel = formatPrice(item.price);
      const priceClass = item.price ? "service-row__price service-row__price--free" : "service-row__price";
      return `
        <article class="service-row${isSelected ? " is-selected" : ""}">
          <span class="service-row__num tabular">${num}</span>
          <div class="service-row__main">
            <h3 class="service-row__name">${item.name}</h3>
            <span class="service-row__cat">${item.categoryLabel}</span>
          </div>
          <span class="${priceClass}">${priceLabel}</span>
          <button type="button" class="service-toggle${isSelected ? " is-selected" : ""}" data-toggle-service="${item.id}" aria-pressed="${isSelected}">
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
              ${isSelected
                ? '<path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
                : '<path d="M8 3.5V12.5M3.5 8H12.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'
              }
            </svg>
            ${isSelected ? "В списке" : "Добавить"}
          </button>
        </article>
      `;
    }).join("");
  }

  function buildBriefText() {
    const selectedItems = DATA.services.filter((s) => state.selected.has(s.id));
    if (selectedItems.length === 0) {
      return `Здравствуйте! Интересует ремонт в Нижнем Новгороде.\nПодскажите, пожалуйста, по срокам и стоимости работ.\n\nТелефон для связи: ${DATA.phone}`;
    }
    const lines = selectedItems.map((s) => `- ${s.name} (${formatPrice(s.price)})`).join("\n");
    return `Здравствуйте! Интересуют следующие работы (${DATA.city}):\n${lines}\n\nПодскажите, пожалуйста, стоимость и ближайшую дату для замера.`;
  }

  function renderBrief() {
    const count = state.selected.size;
    el.selectedInlineCount.textContent = String(count);
    el.dockCount.textContent = String(count);
    el.clearBriefBtn.hidden = count === 0;

    el.briefChecklist.innerHTML = DATA.services.map((item) => {
      const checked = state.selected.has(item.id);
      return `
        <button type="button" class="brief-check${checked ? " is-checked" : ""}" data-toggle-service="${item.id}" aria-pressed="${checked}">
          <span class="brief-check__left">
            <span class="brief-check__box" aria-hidden="true">
              <svg viewBox="0 0 12 12" fill="none">
                <path d="M2.5 6.3L4.8 8.6L9.5 3.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </span>
            <span class="brief-check__name">${item.name}</span>
          </span>
          <span class="brief-check__price">${formatPrice(item.price)}</span>
        </button>
      `;
    }).join("");

    el.briefPreview.textContent = buildBriefText();
  }

  function toggleService(id) {
    if (state.selected.has(id)) {
      state.selected.delete(id);
    } else {
      state.selected.add(id);
    }
    renderServices();
    renderBrief();
  }

  function renderReviewTabs() {
    el.reviewsTabs.innerHTML = DATA.reviews.map((rev, idx) => `
      <button type="button" class="review-tab${idx === state.activeReview ? " is-active" : ""}" data-review-idx="${idx}" role="tab" aria-selected="${idx === state.activeReview}">
        <span class="review-tab__index tabular">0${idx + 1}</span>
        <span class="review-tab__title">${rev.topic}</span>
      </button>
    `).join("");
  }

  function setReview(index, animate = true) {
    const total = DATA.reviews.length;
    state.activeReview = (index + total) % total;
    const current = DATA.reviews[state.activeReview];
    renderReviewTabs();

    const apply = () => {
      el.reviewCounter.textContent = `0${state.activeReview + 1} / 0${total}`;
      el.reviewTopic.textContent = current.topic;
      el.reviewText.textContent = current.text;
    };

    if (!animate) {
      apply();
      return;
    }

    el.reviewCard.classList.add("is-switching");
    setTimeout(() => {
      apply();
      el.reviewCard.classList.remove("is-switching");
    }, 150);
  }

  // Events
  document.addEventListener("click", (e) => {
    const toggleBtn = e.target.closest("[data-toggle-service]");
    if (toggleBtn) {
      toggleService(toggleBtn.dataset.toggleService);
      return;
    }

    const phoneBtn = e.target.closest("[data-copy-phone]");
    if (phoneBtn) {
      copyText(phoneBtn.dataset.copyPhone, "Телефон скопирован");
      return;
    }

    const textBtn = e.target.closest("[data-copy-text]");
    if (textBtn) {
      copyText(textBtn.dataset.copyText, textBtn.dataset.copyLabel || "Скопировано");
      return;
    }

    const tabBtn = e.target.closest("[data-review-idx]");
    if (tabBtn) {
      const idx = Number(tabBtn.dataset.reviewIdx);
      if (idx !== state.activeReview) setReview(idx, true);
    }
  });

  el.filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      state.filter = chip.dataset.filter;
      el.filterChips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle("is-active", active);
        c.setAttribute("aria-selected", String(active));
      });
      renderServices();
    });
  });

  el.serviceSearch.addEventListener("input", () => {
    state.query = el.serviceSearch.value;
    el.searchClear.hidden = state.query.length === 0;
    renderServices();
  });

  el.searchClear.addEventListener("click", () => {
    state.query = "";
    el.serviceSearch.value = "";
    el.searchClear.hidden = true;
    renderServices();
    el.serviceSearch.focus();
  });

  el.resetFiltersBtn.addEventListener("click", () => {
    state.query = "";
    state.filter = "all";
    el.serviceSearch.value = "";
    el.searchClear.hidden = true;
    el.filterChips.forEach((c) => {
      const active = c.dataset.filter === "all";
      c.classList.toggle("is-active", active);
      c.setAttribute("aria-selected", String(active));
    });
    renderServices();
  });

  el.copyBriefBtn.addEventListener("click", () => {
    copyText(buildBriefText(), "Список работ скопирован");
  });

  el.clearBriefBtn.addEventListener("click", () => {
    state.selected.clear();
    renderServices();
    renderBrief();
    showToast("Список работ очищен");
  });

  el.prevReviewBtn.addEventListener("click", () => setReview(state.activeReview - 1, true));
  el.nextReviewBtn.addEventListener("click", () => setReview(state.activeReview + 1, true));

  // Mobile menu
  el.menuToggle.addEventListener("click", () => {
    const isOpen = !el.mobileMenu.hidden;
    el.mobileMenu.hidden = isOpen;
    el.menuToggle.setAttribute("aria-expanded", String(!isOpen));
  });

  el.mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      el.mobileMenu.hidden = true;
      el.menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  // Scroll progress
  function updateScrollProgress() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    el.scrollProgress.style.transform = `scaleX(${ratio})`;
  }
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  updateScrollProgress();

  // Subtle hero glow tracking on desktop
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!prefersReduced && window.matchMedia("(pointer: fine)").matches && el.hero && el.heroGlow) {
    el.hero.addEventListener("pointermove", (e) => {
      const rect = el.hero.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      el.heroGlow.style.left = `${x}%`;
      el.heroGlow.style.top = `${y}%`;
    });
  }

  // Reveal observer with stagger
  const revealItems = document.querySelectorAll(".reveal");
  if (prefersReduced || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = Number(entry.target.dataset.revealDelay || 0);
          setTimeout(() => entry.target.classList.add("is-visible"), delay);
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );
    revealItems.forEach((item) => observer.observe(item));
  }

  // Initial render
  renderServices();
  renderBrief();
  setReview(0, false);
})();
