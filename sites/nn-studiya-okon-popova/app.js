(() => {
  "use strict";

  const BUSINESS = {
    name: "Студия окон Артема Попова",
    phone: "+7 (831) 423-65-50",
    phoneRaw: "+78314236550",
    address: "Улица Бекетова, 13, 2 этаж, ТЦ Бекетов, Советский район, Нижний Новгород, 603057",
    landmark: "Бекетов; Нартова (80 м)",
  };

  const CATEGORY_LABELS = {
    loggias: "Лоджии",
    windows: "Окна",
    finish: "Отделка и шкафы",
  };

  const SERVICES = [
    { id: "loggia-work", name: "Лоджия для удалённой работы", price: 135000, priceLabel: "135 000 ₽", category: "loggias" },
    { id: "loggia-paris", name: "Лоджия «Париж» для приёма гостей", price: 105000, priceLabel: "105 000 ₽", category: "loggias" },
    { id: "loggia-rest", name: "Лоджия для отдыха", price: 125000, priceLabel: "125 000 ₽", category: "loggias" },
    { id: "balcony-rehau", name: "Балконный блок Rehau", price: 27500, priceLabel: "27 500 ₽", category: "windows" },
    { id: "window-2", name: "Двухстворчатое окно ПВХ", price: 20500, priceLabel: "20 500 ₽", category: "windows" },
    { id: "window-3", name: "Трёхстворчатое окно ПВХ", price: 27000, priceLabel: "27 000 ₽", category: "windows" },
    { id: "window-pano", name: "Панорамное остекление", price: 74000, priceLabel: "74 000 ₽", category: "windows" },
    { id: "finish-panels", name: "Отделка ламинированными панелями", price: 38000, priceLabel: "38 000 ₽", category: "finish" },
    { id: "wardrobe-pvc", name: "Шкаф пластиковый", price: 23000, priceLabel: "23 000 ₽", category: "finish" },
    { id: "wardrobe-wood", name: "Деревянный шкаф", price: 18000, priceLabel: "18 000 ₽", category: "finish" },
  ];

  const REVIEWS = [
    {
      topic: "Быстрое изготовление и монтаж",
      text: "Клиенты отмечают качественную работу, быстрое изготовление и установку окон, грамотных вежливых сотрудников и обоснованные цены.",
    },
    {
      topic: "Остекление и отделка балконов",
      text: "Заказчики положительно оценивают остекление и утепление лоджий под ключ, консультации замерщиков и обустройство систем хранения на балконе.",
    },
  ];

  const state = {
    filter: "all",
    selectedIds: new Set(["window-2"]),
    reviewIndex: 0,
  };

  const els = {
    scrollProgress: document.getElementById("scrollProgress"),
    siteHeader: document.getElementById("siteHeader"),
    heroGlint: document.getElementById("heroGlint"),
    catalogGrid: document.getElementById("catalogGrid"),
    filterBtns: Array.from(document.querySelectorAll(".filter-btn")),
    calcChecklist: document.getElementById("calcChecklist"),
    calcSelectedList: document.getElementById("calcSelectedList"),
    calcCount: document.getElementById("calcCount"),
    calcTotal: document.getElementById("calcTotal"),
    dockBadge: document.getElementById("dockBadge"),
    orderComment: document.getElementById("orderComment"),
    clearOrderBtn: document.getElementById("clearOrderBtn"),
    copyOrderBtn: document.getElementById("copyOrderBtn"),
    copyOnClickLinks: Array.from(document.querySelectorAll("[data-copy-on-click]")),
    reviewTabs: Array.from(document.querySelectorAll(".review-tab")),
    reviewContent: document.getElementById("reviewContent"),
    reviewTopic: document.getElementById("reviewTopic"),
    reviewText: document.getElementById("reviewText"),
    reviewCounter: document.getElementById("reviewCounter"),
    prevReviewBtn: document.getElementById("prevReviewBtn"),
    nextReviewBtn: document.getElementById("nextReviewBtn"),
    copyPhoneBtn: document.getElementById("copyPhoneBtn"),
    copyAddressBtn: document.getElementById("copyAddressBtn"),
    toast: document.getElementById("toast"),
    toastText: document.getElementById("toastText"),
  };

  let toastTimer = null;

  function formatRub(value) {
    return `${value.toLocaleString("ru-RU")} ₽`;
  }

  function showToast(message) {
    if (!els.toast || !els.toastText) return;
    els.toastText.textContent = message;
    els.toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      els.toast.hidden = true;
    }, 2600);
  }

  async function copyText(text, successMessage) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const temp = document.createElement("textarea");
        temp.value = text;
        temp.setAttribute("readonly", "");
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }
      showToast(successMessage);
    } catch {
      showToast("Не удалось скопировать — выделите текст вручную");
    }
  }

  function buildOrderText() {
    const chosen = SERVICES.filter((item) => state.selectedIds.has(item.id));
    if (chosen.length === 0) {
      return `Здравствуйте! Хочу уточнить стоимость и замер в «${BUSINESS.name}».`;
    }
    const total = chosen.reduce((sum, item) => sum + item.price, 0);
    const lines = chosen.map((item) => `• ${item.name} — ${item.priceLabel}`);
    const comment = (els.orderComment?.value || "").trim();
    const parts = [
      `Здравствуйте! Заявка в «${BUSINESS.name}»:`,
      "",
      ...lines,
      "",
      `Ориентировочно по прайсу 2ГИС: ${formatRub(total)}`,
    ];
    if (comment) {
      parts.push(`Комментарий: ${comment}`);
    }
    return parts.join("\n");
  }

  function toggleService(id) {
    if (state.selectedIds.has(id)) {
      state.selectedIds.delete(id);
    } else {
      state.selectedIds.add(id);
    }
    renderCatalog(false);
    renderCalculator();
  }

  function createIconCheck() {
    return `<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.2 8.2L6.3 11.3L12.8 4.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  function createIconPlus() {
    return `<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 3.2V12.8M3.2 8H12.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`;
  }

  function createIconClose() {
    return `<svg viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3.5 3.5L10.5 10.5M10.5 3.5L3.5 10.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  }

  function renderCatalog(animate = true) {
    if (!els.catalogGrid) return;
    const filtered = state.filter === "all"
      ? SERVICES
      : SERVICES.filter((item) => item.category === state.filter);

    els.catalogGrid.innerHTML = filtered
      .map((item, idx) => {
        const isSelected = state.selectedIds.has(item.id);
        return `
          <article class="service-card${isSelected ? " is-selected" : ""}${animate ? " is-entering" : ""}" style="animation-delay:${Math.min(idx * 35, 210)}ms">
            <div class="service-card__top">
              <span class="service-card__cat">${CATEGORY_LABELS[item.category]}</span>
            </div>
            <h3 class="service-card__title">${item.name}</h3>
            <div class="service-card__footer">
              <span class="service-card__price tabular">${item.priceLabel}</span>
              <button
                class="service-toggle${isSelected ? " is-added" : ""}"
                type="button"
                data-service-id="${item.id}"
                aria-pressed="${isSelected ? "true" : "false"}"
              >
                ${isSelected ? `${createIconCheck()} В расчёте` : `${createIconPlus()} Добавить`}
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    els.catalogGrid.querySelectorAll("[data-service-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        toggleService(btn.dataset.serviceId);
      });
    });
  }

  function renderCalculator() {
    if (els.calcChecklist) {
      els.calcChecklist.innerHTML = SERVICES.map((item) => {
        const isSelected = state.selectedIds.has(item.id);
        return `
          <button
            class="calc-item${isSelected ? " is-selected" : ""}"
            type="button"
            data-check-id="${item.id}"
            aria-pressed="${isSelected ? "true" : "false"}"
          >
            <span class="calc-item__left">
              <span class="calc-check" aria-hidden="true">${createIconCheck()}</span>
              <span class="calc-item__text">
                <span class="calc-item__name">${item.name}</span>
                <span class="calc-item__cat">${CATEGORY_LABELS[item.category]}</span>
              </span>
            </span>
            <span class="calc-item__price tabular">${item.priceLabel}</span>
          </button>
        `;
      }).join("");

      els.calcChecklist.querySelectorAll("[data-check-id]").forEach((btn) => {
        btn.addEventListener("click", () => toggleService(btn.dataset.checkId));
      });
    }

    const chosen = SERVICES.filter((item) => state.selectedIds.has(item.id));
    const total = chosen.reduce((sum, item) => sum + item.price, 0);

    if (els.calcSelectedList) {
      if (chosen.length === 0) {
        els.calcSelectedList.innerHTML = `<p class="calc-empty">Отметьте нужные окна, лоджию или отделку, чтобы посчитать ориентировочную сумму.</p>`;
      } else {
        els.calcSelectedList.innerHTML = chosen
          .map(
            (item) => `
              <div class="selected-row">
                <span class="selected-row__name">${item.name}</span>
                <span class="selected-row__right">
                  <span class="selected-row__price tabular">${item.priceLabel}</span>
                  <button class="selected-row__remove" type="button" data-remove-id="${item.id}" aria-label="Убрать ${item.name}">
                    ${createIconClose()}
                  </button>
                </span>
              </div>
            `
          )
          .join("");

        els.calcSelectedList.querySelectorAll("[data-remove-id]").forEach((btn) => {
          btn.addEventListener("click", () => toggleService(btn.dataset.removeId));
        });
      }
    }

    if (els.calcCount) {
      els.calcCount.textContent = String(chosen.length);
    }
    if (els.calcTotal) {
      els.calcTotal.textContent = formatRub(total);
    }
    if (els.dockBadge) {
      els.dockBadge.textContent = String(chosen.length);
      els.dockBadge.hidden = chosen.length === 0;
    }
  }

  function setReview(index) {
    const normalized = (index + REVIEWS.length) % REVIEWS.length;
    state.reviewIndex = normalized;
    const item = REVIEWS[normalized];

    els.reviewTabs.forEach((tab, idx) => {
      const active = idx === normalized;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });

    if (els.reviewCounter) {
      els.reviewCounter.textContent = `${normalized + 1} / ${REVIEWS.length}`;
    }

    if (els.reviewContent && els.reviewTopic && els.reviewText) {
      els.reviewContent.classList.add("is-switching");
      window.setTimeout(() => {
        els.reviewTopic.textContent = item.topic;
        els.reviewText.textContent = item.text;
        els.reviewContent.classList.remove("is-switching");
      }, 150);
    }
  }

  function initFilters() {
    els.filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextFilter = btn.dataset.filter || "all";
        if (state.filter === nextFilter) return;
        state.filter = nextFilter;

        els.filterBtns.forEach((item) => {
          const active = item === btn;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-selected", active ? "true" : "false");
        });

        renderCatalog(true);
      });
    });
  }

  function initScrollEffects() {
    const updateScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      if (els.scrollProgress) {
        els.scrollProgress.style.width = `${progress.toFixed(2)}%`;
      }
      if (els.siteHeader) {
        els.siteHeader.classList.toggle("is-scrolled", scrollTop > 20);
      }
    };

    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
    updateScroll();

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const revealItems = Array.from(document.querySelectorAll(".reveal"));
    if (prefersReduced || !("IntersectionObserver" in window)) {
      revealItems.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    revealItems.forEach((el) => observer.observe(el));
  }

  function initHeroGlint() {
    if (!els.heroGlint) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const hero = document.querySelector(".hero");
    if (!hero) return;

    hero.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      const rect = hero.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 28;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 20;
      els.heroGlint.style.transform = `translate(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px))`;
    });
  }

  function initActions() {
    els.clearOrderBtn?.addEventListener("click", () => {
      state.selectedIds.clear();
      renderCatalog(false);
      renderCalculator();
      showToast("Расчёт очищен");
    });

    els.copyOrderBtn?.addEventListener("click", () => {
      copyText(buildOrderText(), "Заявка скопирована — вставьте в чат");
    });

    els.copyOnClickLinks.forEach((link) => {
      link.addEventListener("click", () => {
        copyText(buildOrderText(), "Заявка скопирована перед переходом");
      });
    });

    els.copyPhoneBtn?.addEventListener("click", () => {
      copyText(BUSINESS.phone, `Телефон скопирован: ${BUSINESS.phone}`);
    });

    els.copyAddressBtn?.addEventListener("click", () => {
      copyText(BUSINESS.address, "Адрес скопирован");
    });

    els.reviewTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        setReview(Number(tab.dataset.review || 0));
      });
    });

    els.prevReviewBtn?.addEventListener("click", () => setReview(state.reviewIndex - 1));
    els.nextReviewBtn?.addEventListener("click", () => setReview(state.reviewIndex + 1));
  }

  renderCatalog(false);
  renderCalculator();
  initFilters();
  initActions();
  initScrollEffects();
  initHeroGlint();
})();
