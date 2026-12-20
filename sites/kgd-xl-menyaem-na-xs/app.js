(() => {
  "use strict";

  // Точные данные услуг из карточки студии (businesses-50.json)
  const SERVICES = [
    {
      name: "Перезагрузка (СПА-программа)",
      price: "от 4 300 ₽",
      priceNum: 4300,
      category: "spa",
      catLabel: "СПА-программа"
    },
    {
      name: "День для себя (СПА-программа)",
      price: "от 3 800 ₽",
      priceNum: 3800,
      category: "spa",
      catLabel: "СПА-программа"
    },
    {
      name: "Магия Восстановления (СПА-программа)",
      price: "от 4 000 ₽",
      priceNum: 4000,
      category: "spa",
      catLabel: "СПА-программа"
    },
    {
      name: "Тайна горячих камней (СПА-программа)",
      price: "от 4 500 ₽",
      priceNum: 4500,
      category: "spa",
      catLabel: "СПА-программа"
    },
    {
      name: "Chill Out | Чилл Аут | Полный релакс",
      price: "от 5 200 ₽",
      priceNum: 5200,
      category: "spa",
      catLabel: "СПА-программа"
    },
    {
      name: "Ritual hair touch | Ритуал прикосновения к волосам",
      price: "от 3 500 ₽",
      priceNum: 3500,
      category: "hair",
      catLabel: "Тело и волосы"
    },
    {
      name: "Hair and body touch | Тело и волосы",
      price: "5 800 ₽",
      priceNum: 5800,
      category: "hair",
      catLabel: "Тело и волосы"
    },
    {
      name: "Full body and Hair Touch | Полный комплекс: Тело и волосы",
      price: "7 200 ₽",
      priceNum: 7200,
      category: "hair",
      catLabel: "Тело и волосы"
    },
    {
      name: "Общие массажи и оздоровительные",
      price: "от 2 200 ₽",
      priceNum: 2200,
      category: "massage",
      catLabel: "Массаж"
    },
    {
      name: "Коррекция фигуры",
      price: "от 2 000 ₽",
      priceNum: 2000,
      category: "massage",
      catLabel: "Коррекция фигуры"
    },
    {
      name: "Комплексы",
      price: "от 2 500 ₽",
      priceNum: 2500,
      category: "massage",
      catLabel: "Комплекс"
    },
    {
      name: "Общий массаж (первое посещение по акции «Знакомство с мастером»)",
      price: "2 500 ₽",
      priceNum: 2500,
      category: "massage",
      catLabel: "Первое посещение"
    }
  ];

  const STORAGE_KEY = "kgd-xl-xs-selection-v2";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let activeFilter = "all";
  let sortAsc = false;
  let selectedNames = loadSelection();
  let toastTimer = null;

  // Элементы DOM
  const scrollProgress = document.getElementById("scrollProgress");
  const siteHeader = document.querySelector(".site-header");
  const hero = document.getElementById("hero");
  const heroGlow = document.getElementById("heroGlow");
  const programsGrid = document.getElementById("programsGrid");
  const filterPills = Array.from(document.querySelectorAll(".filter-pill"));
  const sortPriceBtn = document.getElementById("sortPriceBtn");
  const sortPriceLabel = document.getElementById("sortPriceLabel");

  const headerCount = document.getElementById("headerCount");
  const floatingSheetBtn = document.getElementById("floatingSheetBtn");
  const floatingCount = document.getElementById("floatingCount");
  const openSheetHeader = document.getElementById("openSheetHeader");
  const closeSheetBtn = document.getElementById("closeSheetBtn");
  const sheetBackdrop = document.getElementById("sheetBackdrop");
  const sheetDrawer = document.getElementById("sheetDrawer");
  const sheetItems = document.getElementById("sheetItems");
  const copySheetBtn = document.getElementById("copySheetBtn");
  const clearSheetBtn = document.getElementById("clearSheetBtn");
  const toastEl = document.getElementById("toast");

  function loadSelection() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((name) => SERVICES.some((s) => s.name === name))
        : [];
    } catch {
      return [];
    }
  }

  function saveSelection() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedNames));
    } catch {
      // ignore storage errors
    }
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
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

  // ===== Прогресс скролла и тень шапки =====
  function updateScrollUI() {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    if (scrollProgress) {
      scrollProgress.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", window.scrollY > 12);
    }
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  // ===== Деликатное свечение за курсором в hero =====
  if (hero && heroGlow && !reducedMotion) {
    hero.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const rect = hero.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      heroGlow.style.setProperty("--glow-x", `${x.toFixed(1)}%`);
      heroGlow.style.setProperty("--glow-y", `${y.toFixed(1)}%`);
    });
  }

  // ===== IntersectionObserver reveal с fallback =====
  const revealNodes = Array.from(document.querySelectorAll(".reveal"));
  if (!reducedMotion && "IntersectionObserver" in window) {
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
    revealNodes.forEach((el) => observer.observe(el));

    // Страховка на случай быстрой прокрутки / малого вьюпорта
    window.setTimeout(() => {
      revealNodes.forEach((el) => {
        if (!el.classList.contains("is-visible")) {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight * 1.15) {
            el.classList.add("is-visible");
          }
        }
      });
    }, 900);
  } else {
    revealNodes.forEach((el) => el.classList.add("is-visible"));
  }

  // ===== Подсветка активного пункта навигации =====
  const navLinks = Array.from(document.querySelectorAll(".site-nav__link"));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute("href");
      return id && id.startsWith("#") ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if (sections.length && "IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (!visible.length) return;
        const activeId = `#${visible[0].target.id}`;
        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === activeId);
        });
      },
      { threshold: [0.25, 0.5], rootMargin: "-15% 0px -45% 0px" }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  // ===== Рендер программ =====
  function getFilteredServices() {
    const list =
      activeFilter === "all"
        ? SERVICES.slice()
        : SERVICES.filter((s) => s.category === activeFilter);
    if (sortAsc) {
      list.sort((a, b) => a.priceNum - b.priceNum);
    }
    return list;
  }

  function renderPrograms() {
    if (!programsGrid) return;
    const list = getFilteredServices();
    programsGrid.innerHTML = "";

    list.forEach((service) => {
      const isSelected = selectedNames.includes(service.name);
      const card = document.createElement("article");
      card.className = `program-card${isSelected ? " is-selected" : ""}`;

      const iconSvg = isSelected
        ? `<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 8.5L6.5 11.5L12.5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`
        : `<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 3.5V12.5M3.5 8H12.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;

      card.innerHTML = `
        <div class="program-card__body">
          <div class="program-card__cat">${escapeHtml(service.catLabel)}</div>
          <h3 class="program-card__title">${escapeHtml(service.name)}</h3>
        </div>
        <div class="program-card__foot">
          <span class="program-card__price tabular">${escapeHtml(service.price)}</span>
          <button class="program-select-btn${isSelected ? " is-selected" : ""}" type="button" data-toggle-service="${escapeAttr(service.name)}" aria-pressed="${isSelected ? "true" : "false"}">
            ${iconSvg}
            <span>${isSelected ? "Выбрано" : "Выбрать"}</span>
          </button>
        </div>
      `;
      programsGrid.appendChild(card);
    });

    // Синхронизировать кнопку в spotlight
    document.querySelectorAll(".spotlight [data-toggle-service]").forEach((btn) => {
      const name = btn.getAttribute("data-toggle-service");
      const active = selectedNames.includes(name);
      btn.classList.toggle("btn--amber", active);
      btn.classList.toggle("btn--primary", !active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.innerHTML = active ? "<span>В листе записи</span>" : "<span>В лист записи</span>";
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, "&#39;");
  }

  function toggleService(name) {
    const idx = selectedNames.indexOf(name);
    if (idx === -1) {
      selectedNames.push(name);
      showToast("Добавлено в лист записи");
    } else {
      selectedNames.splice(idx, 1);
      showToast("Убрано из листа записи");
    }
    saveSelection();
    renderPrograms();
    renderSheet();
  }

  function renderSheet() {
    const count = selectedNames.length;
    if (headerCount) {
      headerCount.textContent = String(count);
      headerCount.hidden = count === 0;
    }
    if (floatingCount) {
      floatingCount.textContent = String(count);
    }
    if (floatingSheetBtn) {
      floatingSheetBtn.hidden = count === 0;
    }

    if (!sheetItems) return;
    sheetItems.innerHTML = "";

    if (count === 0) {
      sheetItems.innerHTML = `<div class="drawer-empty">Пока ничего не выбрано. Нажмите «Выбрать» на интересующих программах, чтобы собрать удобный список для записи.</div>`;
      if (copySheetBtn) copySheetBtn.disabled = true;
      if (clearSheetBtn) clearSheetBtn.hidden = true;
      return;
    }

    if (copySheetBtn) copySheetBtn.disabled = false;
    if (clearSheetBtn) clearSheetBtn.hidden = false;

    selectedNames.forEach((name) => {
      const service = SERVICES.find((s) => s.name === name);
      if (!service) return;
      const row = document.createElement("div");
      row.className = "drawer-item";
      row.innerHTML = `
        <div class="drawer-item__copy">
          <div class="drawer-item__title">${escapeHtml(service.name)}</div>
          <div class="drawer-item__price tabular">${escapeHtml(service.price)}</div>
        </div>
        <button class="drawer-item__remove" type="button" data-remove-service="${escapeAttr(service.name)}" aria-label="Удалить">
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M4 4L12 12M12 4L4 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </button>
      `;
      sheetItems.appendChild(row);
    });
  }

  function openSheet() {
    if (!sheetDrawer || !sheetBackdrop) return;
    sheetBackdrop.hidden = false;
    sheetDrawer.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeSheet() {
    if (!sheetDrawer || !sheetBackdrop) return;
    sheetBackdrop.hidden = true;
    sheetDrawer.hidden = true;
    document.body.style.overflow = "";
  }

  // ===== Обработчики событий =====
  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      activeFilter = pill.dataset.filter || "all";
      filterPills.forEach((btn) => {
        const isCurrent = btn === pill;
        btn.classList.toggle("is-active", isCurrent);
        btn.setAttribute("aria-selected", isCurrent ? "true" : "false");
      });
      renderPrograms();
    });
  });

  if (sortPriceBtn && sortPriceLabel) {
    sortPriceBtn.addEventListener("click", () => {
      sortAsc = !sortAsc;
      sortPriceBtn.classList.toggle("is-active", sortAsc);
      sortPriceBtn.setAttribute("aria-pressed", sortAsc ? "true" : "false");
      sortPriceLabel.textContent = sortAsc ? "Сначала доступнее" : "По порядку";
      renderPrograms();
    });
  }

  document.addEventListener("click", (e) => {
    const toggleBtn = e.target.closest("[data-toggle-service]");
    if (toggleBtn) {
      const name = toggleBtn.getAttribute("data-toggle-service");
      if (name) toggleService(name);
      return;
    }

    const removeBtn = e.target.closest("[data-remove-service]");
    if (removeBtn) {
      const name = removeBtn.getAttribute("data-remove-service");
      if (name) toggleService(name);
      return;
    }

    const copyBtn = e.target.closest("[data-copy]");
    if (copyBtn) {
      const value = copyBtn.getAttribute("data-copy");
      const label = copyBtn.getAttribute("data-copy-label") || "Скопировано";
      if (value) copyText(value, label);
    }
  });

  if (openSheetHeader) openSheetHeader.addEventListener("click", openSheet);
  if (floatingSheetBtn) floatingSheetBtn.addEventListener("click", openSheet);
  if (closeSheetBtn) closeSheetBtn.addEventListener("click", closeSheet);
  if (sheetBackdrop) sheetBackdrop.addEventListener("click", closeSheet);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && sheetDrawer && !sheetDrawer.hidden) {
      closeSheet();
    }
  });

  if (copySheetBtn) {
    copySheetBtn.addEventListener("click", () => {
      if (!selectedNames.length) return;
      const lines = selectedNames.map((name, i) => {
        const svc = SERVICES.find((s) => s.name === name);
        return `${i + 1}. ${name}${svc ? ` — ${svc.price}` : ""}`;
      });
      const text = `Здравствуйте! Хочу записаться в «Xl меняем на Xs»:\n${lines.join("\n")}`;
      copyText(text, "Список скопирован");
    });
  }

  if (clearSheetBtn) {
    clearSheetBtn.addEventListener("click", () => {
      selectedNames = [];
      saveSelection();
      renderPrograms();
      renderSheet();
      showToast("Лист записи очищен");
    });
  }

  // Первичный рендер
  renderPrograms();
  renderSheet();
})();
