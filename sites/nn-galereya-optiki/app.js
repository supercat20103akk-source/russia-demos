(() => {
  "use strict";

  // Точные позиции из карточки 2ГИС (businesses-50.json)
  const CATALOG = [
    { id: "nikitana-w", name: 'Оправа женская "Nikitana"', brand: "Nikitana", category: "frame", categoryLabel: "Оправа", priceNum: 1000, priceText: "1 000 ₽" },
    { id: "nikitana-m", name: 'Оправа мужская "Nikitana"', brand: "Nikitana", category: "frame", categoryLabel: "Оправа", priceNum: 1000, priceText: "1 000 ₽" },
    { id: "amshar-w", name: 'Оправа женская "AMSHAR"', brand: "AMSHAR", category: "frame", categoryLabel: "Оправа", priceNum: 1400, priceText: "1 400 ₽" },
    { id: "glodiatr", name: 'Оправа "Glodiatr"', brand: "Glodiatr", category: "frame", categoryLabel: "Оправа", priceNum: 2500, priceText: "2 500 ₽" },
    { id: "santarelli-w", name: 'Оправа женская "Santarelli"', brand: "Santarelli", category: "frame", categoryLabel: "Оправа", priceNum: 2800, priceText: "2 800 ₽" },
    { id: "boccaccio-w", name: 'Оправа женская "Boccaccio"', brand: "Boccaccio", category: "frame", categoryLabel: "Оправа", priceNum: 3800, priceText: "3 800 ₽" },
    { id: "lacoste-m", name: 'Оправа мужская "Lacoste"', brand: "Lacoste", category: "frame", categoryLabel: "Оправа", priceNum: 6300, priceText: "6 300 ₽" },
    { id: "biotrue-oneday", name: "Контактные линзы Bausch+Lomb Biotrue ONEday", brand: "Bausch+Lomb", category: "lens", categoryLabel: "Контактные линзы", priceNum: 1350, priceText: "1 350 ₽" },
    { id: "acuvue-oasys", name: "Контактные линзы Acuvue Oasys", brand: "Acuvue", category: "lens", categoryLabel: "Контактные линзы", priceNum: 1400, priceText: "1 400 ₽" }
  ];

  const STORAGE_KEY = "nn-galereya-optiki-selection-v2";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const state = {
    filter: "all",
    search: "",
    sort: "default",
    selection: loadSelection()
  };

  // DOM
  const scrollProgressBar = document.getElementById("scrollProgressBar");
  const siteHeader = document.getElementById("siteHeader");
  const hero = document.getElementById("hero");
  const catalogGrid = document.getElementById("catalogGrid");
  const catalogEmpty = document.getElementById("catalogEmpty");
  const catalogSearch = document.getElementById("catalogSearch");
  const catalogSort = document.getElementById("catalogSort");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");
  const filterTabs = Array.from(document.querySelectorAll(".filter-tab"));
  const navLinks = Array.from(document.querySelectorAll(".site-nav__link"));

  const openSelectionBtn = document.getElementById("openSelectionBtn");
  const closeSelectionBtn = document.getElementById("closeSelectionBtn");
  const selectionDrawer = document.getElementById("selectionDrawer");
  const drawerBackdrop = document.getElementById("drawerBackdrop");
  const drawerBody = document.getElementById("drawerBody");
  const drawerFoot = document.getElementById("drawerFoot");
  const drawerTotal = document.getElementById("drawerTotal");
  const headerCount = document.getElementById("headerCount");
  const copySelectionBtn = document.getElementById("copySelectionBtn");
  const clearSelectionBtn = document.getElementById("clearSelectionBtn");
  const copyAddressBtn = document.getElementById("copyAddressBtn");
  const copyPhoneBtn = document.getElementById("copyPhoneBtn");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;

  function loadSelection() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveSelection() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.selection));
    } catch {
      // ignore storage errors
    }
  }

  function formatPrice(num) {
    return `${num.toLocaleString("ru-RU")} ₽`;
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      showToast(successMsg);
    } catch {
      showToast("Не удалось скопировать");
    }
  }

  function getFilteredItems() {
    const q = state.search.trim().toLowerCase();
    let list = CATALOG.filter((item) => {
      const matchesCat = state.filter === "all" || item.category === state.filter;
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });

    if (state.sort === "price-asc") {
      list = [...list].sort((a, b) => a.priceNum - b.priceNum);
    } else if (state.sort === "price-desc") {
      list = [...list].sort((a, b) => b.priceNum - a.priceNum);
    }
    return list;
  }

  function renderCatalog() {
    const items = getFilteredItems();
    if (!catalogGrid) return;

    if (items.length === 0) {
      catalogGrid.innerHTML = "";
      if (catalogEmpty) catalogEmpty.hidden = false;
      return;
    }

    if (catalogEmpty) catalogEmpty.hidden = true;

    catalogGrid.innerHTML = items
      .map((item, idx) => {
        const qty = Number(state.selection[item.id] || 0);
        const addedClass = qty > 0 ? " is-added" : "";
        const btnLabel = qty > 0 ? `В подборке (${qty})` : "В подборку";
        const num = String(idx + 1).padStart(2, "0");

        return `
          <article class="product-card" data-id="${item.id}">
            <div>
              <div class="product-card__top">
                <span class="product-card__cat">${item.categoryLabel}</span>
                <span class="product-card__index tabular">${num}</span>
              </div>
              <h3 class="product-card__name">${escapeHtml(item.name)}</h3>
              <p class="product-card__brand">Бренд: ${escapeHtml(item.brand)}</p>
            </div>
            <div class="product-card__foot">
              <span class="product-card__price tabular">${item.priceText}</span>
              <button class="add-btn${addedClass}" type="button" data-add="${item.id}">
                ${btnLabel}
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getSelectionSummary() {
    let totalCount = 0;
    let totalSum = 0;
    const rows = [];

    for (const item of CATALOG) {
      const qty = Number(state.selection[item.id] || 0);
      if (qty > 0) {
        totalCount += qty;
        totalSum += item.priceNum * qty;
        rows.push({ item, qty });
      }
    }
    return { totalCount, totalSum, rows };
  }

  function renderSelection() {
    const { totalCount, totalSum, rows } = getSelectionSummary();

    if (headerCount) headerCount.textContent = String(totalCount);
    if (openSelectionBtn) openSelectionBtn.classList.toggle("has-items", totalCount > 0);

    if (!drawerBody || !drawerFoot || !drawerTotal) return;

    if (rows.length === 0) {
      drawerBody.innerHTML = `<p class="drawer-empty">Подборка пока пуста. Добавьте оправы или контактные линзы из каталога, чтобы удобно уточнить наличие по телефону.</p>`;
      drawerFoot.hidden = true;
      return;
    }

    drawerFoot.hidden = false;
    drawerTotal.textContent = formatPrice(totalSum);

    drawerBody.innerHTML = rows
      .map(
        ({ item, qty }) => `
        <div class="drawer-item">
          <div class="drawer-item__info">
            <p class="drawer-item__name">${escapeHtml(item.name)}</p>
            <p class="drawer-item__price tabular">${item.priceText} × ${qty} = ${formatPrice(item.priceNum * qty)}</p>
          </div>
          <div class="qty-controls">
            <button class="qty-btn" type="button" data-dec="${item.id}" aria-label="Уменьшить количество">−</button>
            <span class="tabular">${qty}</span>
            <button class="qty-btn" type="button" data-inc="${item.id}" aria-label="Увеличить количество">+</button>
          </div>
        </div>
      `
      )
      .join("");
  }

  function openDrawer() {
    if (!selectionDrawer || !drawerBackdrop) return;
    drawerBackdrop.hidden = false;
    selectionDrawer.hidden = false;
    selectionDrawer.setAttribute("aria-hidden", "false");
    openSelectionBtn?.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    if (!selectionDrawer || !drawerBackdrop) return;
    drawerBackdrop.hidden = true;
    selectionDrawer.hidden = true;
    selectionDrawer.setAttribute("aria-hidden", "true");
    openSelectionBtn?.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  // Обработчики каталога
  catalogGrid?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add]");
    if (!btn) return;
    const id = btn.getAttribute("data-add");
    state.selection[id] = Number(state.selection[id] || 0) + 1;
    saveSelection();
    renderCatalog();
    renderSelection();
    showToast("Добавлено в подборку");
  });

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      state.filter = tab.getAttribute("data-filter") || "all";
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      renderCatalog();
    });
  });

  catalogSearch?.addEventListener("input", () => {
    state.search = catalogSearch.value;
    renderCatalog();
  });

  catalogSort?.addEventListener("change", () => {
    state.sort = catalogSort.value;
    renderCatalog();
  });

  resetFiltersBtn?.addEventListener("click", () => {
    state.filter = "all";
    state.search = "";
    state.sort = "default";
    if (catalogSearch) catalogSearch.value = "";
    if (catalogSort) catalogSort.value = "default";
    filterTabs.forEach((t) => {
      const active = t.getAttribute("data-filter") === "all";
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
    });
    renderCatalog();
  });

  // Drawer события
  openSelectionBtn?.addEventListener("click", openDrawer);
  closeSelectionBtn?.addEventListener("click", closeDrawer);
  drawerBackdrop?.addEventListener("click", closeDrawer);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && selectionDrawer && !selectionDrawer.hidden) {
      closeDrawer();
    }
  });

  drawerBody?.addEventListener("click", (e) => {
    const inc = e.target.closest("[data-inc]");
    const dec = e.target.closest("[data-dec]");
    if (inc) {
      const id = inc.getAttribute("data-inc");
      state.selection[id] = Number(state.selection[id] || 0) + 1;
    } else if (dec) {
      const id = dec.getAttribute("data-dec");
      const next = Number(state.selection[id] || 0) - 1;
      if (next <= 0) delete state.selection[id];
      else state.selection[id] = next;
    } else {
      return;
    }
    saveSelection();
    renderCatalog();
    renderSelection();
  });

  copySelectionBtn?.addEventListener("click", () => {
    const { rows, totalSum } = getSelectionSummary();
    if (rows.length === 0) return;
    const lines = [
      "Галерея оптики — моя подборка:",
      ...rows.map(({ item, qty }) => `• ${item.name} — ${qty} шт. (${formatPrice(item.priceNum * qty)})`),
      `Ориентировочно: ${formatPrice(totalSum)}`,
      "Телефон салона: +7 (831) 245-15-40"
    ];
    copyText(lines.join("\n"), "Список подборки скопирован");
  });

  clearSelectionBtn?.addEventListener("click", () => {
    state.selection = {};
    saveSelection();
    renderCatalog();
    renderSelection();
    showToast("Подборка очищена");
  });

  // Копирование адреса и телефона
  copyAddressBtn?.addEventListener("click", () => {
    const text = copyAddressBtn.getAttribute("data-copy") || "";
    copyText(text, "Адрес скопирован");
  });

  copyPhoneBtn?.addEventListener("click", () => {
    const text = copyPhoneBtn.getAttribute("data-copy") || "";
    copyText(text, "Номер телефона скопирован");
  });

  // Прогресс-бар скролла и состояние шапки
  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    if (scrollProgressBar) scrollProgressBar.style.width = `${pct.toFixed(2)}%`;
    if (siteHeader) siteHeader.classList.toggle("is-scrolled", scrollTop > 16);
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  // Деликатное свечение за курсором в hero (только десктоп)
  if (hero && !reducedMotion && window.matchMedia("(pointer: fine)").matches) {
    hero.addEventListener("pointermove", (e) => {
      const rect = hero.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      hero.style.setProperty("--mx", `${x.toFixed(1)}%`);
      hero.style.setProperty("--my", `${y.toFixed(1)}%`);
    }, { passive: true });
  }

  // Scroll-reveal с fallback
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  // Подсветка активного пункта навигации
  const sectionIds = navLinks.map((a) => a.getAttribute("href")?.slice(1)).filter(Boolean);
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

  if ("IntersectionObserver" in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-30% 0px -55% 0px" }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  // Первичный рендер
  renderCatalog();
  renderSelection();
})();
