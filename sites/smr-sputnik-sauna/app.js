(() => {
  "use strict";

  // Точные данные из записи smr-sputnik-sauna в businesses-50.json
  const ROOMS = [
    {
      id: "room-1",
      number: "01",
      name: "Номер 1",
      capacity: 6,
      capacityLabel: "вместимость 6 человек",
      price: 1900,
      priceFormatted: "1 900 ₽",
      amenities: ["хамам", "бассейн", "финская парилка", "банкетная зона", "караоке"],
      featured: false
    },
    {
      id: "room-2",
      number: "02",
      name: "Номер 2",
      capacity: 10,
      capacityLabel: "вместимость 10 человек",
      price: 2500,
      priceFormatted: "2 500 ₽",
      amenities: ["хамам", "большой бассейн", "финская парилка", "бильярд", "банкетная зона", "караоке"],
      featured: true
    },
    {
      id: "room-3",
      number: "03",
      name: "Номер 3",
      capacity: 6,
      capacityLabel: "вместимость 6 человек",
      price: 1600,
      priceFormatted: "1 600 ₽",
      amenities: [],
      featured: false
    },
    {
      id: "room-4",
      number: "04",
      name: "Номер 4",
      capacity: 6,
      capacityLabel: "вместимость 6 человек",
      price: 1600,
      priceFormatted: "1 600 ₽",
      amenities: [],
      featured: false
    }
  ];

  // Все 3 реальных пересказа отзывов из JSON без имён авторов
  const REVIEWS = [
    {
      topic: "Семейный отдых и бассейн",
      text: "Гости отмечают тёплый и чистый бассейн, комфортный для детей, уютную обстановку, чистоту в номерах и внимательное отношение администратора и горничной."
    },
    {
      topic: "Праздники и компания",
      text: "Посетители не первый раз отмечают в комплексе дни рождения, хвалят номер с хамамом и бильярдом, обновлённую парилку и гостеприимство персонала."
    },
    {
      topic: "Замечания по брони и уборке",
      text: "В отдельных отзывах упоминаются холодный бассейн, наличие насекомых на лавочках и в хамаме, а также накладки с предварительным бронированием."
    }
  ];

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function formatRub(value) {
    return `${new Intl.NumberFormat("ru-RU").format(value)} ₽`;
  }

  function pluralHours(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return `${n} час`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return `${n} часа`;
    return `${n} часов`;
  }

  // Toast
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    requestAnimationFrame(() => {
      toastEl.classList.add("is-visible");
    });
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
      setTimeout(() => {
        if (!toastEl.classList.contains("is-visible")) {
          toastEl.hidden = true;
        }
      }, 240);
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
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      showToast(successMsg || "Скопировано");
    } catch {
      showToast("Не удалось скопировать");
    }
  }

  // Прогресс-бар скролла + подсветка активного пункта навигации
  function initScrollUI() {
    const progressEl = document.getElementById("scrollProgress");
    const navLinks = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);

    let ticking = false;

    function update() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (progressEl) {
        const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
        progressEl.style.transform = `scaleX(${ratio})`;
      }

      if (sections.length) {
        let currentId = sections[0].id;
        for (const section of sections) {
          if (section.getBoundingClientRect().top <= 160) {
            currentId = section.id;
          }
        }
        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === `#${currentId}`);
        });
      }
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  // Staggered IntersectionObserver reveal
  function initReveal() {
    const els = Array.from(document.querySelectorAll(".reveal"));
    if (!els.length) return;

    if (reducedMotion || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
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
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    els.forEach((el) => observer.observe(el));

    // Fallback: если что-то уже в зоне видимости при загрузке
    setTimeout(() => {
      els.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95) {
          el.classList.add("is-visible");
        }
      });
    }, 350);
  }

  // Мягкое свечение за курсором в hero (только десктоп, без canvas)
  function initHeroGlow() {
    const hero = document.getElementById("hero");
    if (!hero || reducedMotion || !window.matchMedia("(pointer: fine)").matches) return;

    hero.addEventListener(
      "pointermove",
      (e) => {
        const rect = hero.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        hero.style.setProperty("--mx", `${x.toFixed(1)}%`);
        hero.style.setProperty("--my", `${y.toFixed(1)}%`);
      },
      { passive: true }
    );
  }

  // Мобильное меню
  function initMobileMenu() {
    const toggle = document.getElementById("menuToggle");
    const menu = document.getElementById("mobileNav");
    if (!toggle || !menu) return;

    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      menu.hidden = expanded;
    });

    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", "false");
        menu.hidden = true;
      });
    });
  }

  // Карточки номеров + фильтр по вместимости
  let selectedRoomId = ROOMS[0].id;
  let currentHours = 2;

  function renderRooms(filter = "all") {
    const grid = document.getElementById("roomsGrid");
    if (!grid) return;

    const list =
      filter === "all" ? ROOMS : ROOMS.filter((r) => String(r.capacity) === String(filter));

    grid.innerHTML = list
      .map((room) => {
        const featuresHtml = room.amenities.length
          ? `<ul class="room-card__features">${room.amenities
              .map((a) => `<li class="room-card__feature">${a}</li>`)
              .join("")}</ul>`
          : `<p class="room-card__empty">Подробное наполнение уточняйте по телефону.</p>`;

        return `
          <article class="room-card${room.featured ? " room-card--featured" : ""}">
            <div>
              <div class="room-card__top">
                <span class="room-card__index tabular">Номер ${room.number}</span>
                <span class="room-card__capacity tabular">${room.capacityLabel}</span>
              </div>
              <h3 class="room-card__name">${room.name}</h3>
              ${featuresHtml}
            </div>
            <div class="room-card__divider">
              <div class="room-card__price-wrap">
                <span class="room-card__price tabular">${room.priceFormatted}</span>
                <span class="room-card__price-note">По данным карточки в 2ГИС</span>
              </div>
              <button class="room-card__action" type="button" data-select-room="${room.id}">
                <span>Рассчитать</span>
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M3.5 8h9M8.5 4l4 4-4 4"/>
                </svg>
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-select-room]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedRoomId = btn.dataset.selectRoom;
        updateCalculatorUI();
        const calcSection = document.getElementById("calculator");
        if (calcSection) calcSection.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
      });
    });
  }

  function initRoomFilter() {
    const filterWrap = document.getElementById("roomFilter");
    if (!filterWrap) return;

    filterWrap.querySelectorAll(".filter-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        filterWrap.querySelectorAll(".filter-chip").forEach((c) => c.classList.remove("is-active"));
        chip.classList.add("is-active");
        renderRooms(chip.dataset.filter);
      });
    });
  }

  // Калькулятор
  function renderCalcRoomButtons() {
    const container = document.getElementById("calcRooms");
    if (!container) return;

    container.innerHTML = ROOMS.map(
      (room) => `
      <button
        type="button"
        class="calc-room-btn${room.id === selectedRoomId ? " is-active" : ""}"
        role="radio"
        aria-checked="${room.id === selectedRoomId}"
        data-room-id="${room.id}"
      >
        <span class="calc-room-btn__name">${room.name}</span>
        <span class="calc-room-btn__meta tabular">${room.capacity} чел. · ${room.priceFormatted}</span>
      </button>
    `
    ).join("");

    container.querySelectorAll(".calc-room-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedRoomId = btn.dataset.roomId;
        updateCalculatorUI();
      });
    });
  }

  function updateCalculatorUI() {
    const room = ROOMS.find((r) => r.id === selectedRoomId) || ROOMS[0];
    const total = room.price * currentHours;

    document.querySelectorAll(".calc-room-btn").forEach((btn) => {
      const active = btn.dataset.roomId === room.id;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-checked", String(active));
    });

    const slider = document.getElementById("hoursInput");
    const minus = document.getElementById("hoursMinus");
    const plus = document.getElementById("hoursPlus");
    const readout = document.getElementById("hoursReadout");
    const sumCap = document.getElementById("summaryCapacity");
    const sumName = document.getElementById("summaryRoomName");
    const sumAmen = document.getElementById("summaryAmenities");
    const sumRate = document.getElementById("summaryRate");
    const sumHours = document.getElementById("summaryHours");
    const sumTotal = document.getElementById("summaryTotal");

    if (slider) slider.value = String(currentHours);
    if (minus) minus.disabled = currentHours <= 1;
    if (plus) plus.disabled = currentHours >= 12;
    if (readout) readout.textContent = pluralHours(currentHours);
    if (sumCap) sumCap.textContent = `${room.capacity} человек`;
    if (sumName) sumName.textContent = room.name;
    if (sumAmen) {
      sumAmen.textContent = room.amenities.length
        ? room.amenities.join(", ")
        : "Подробное наполнение уточняйте по телефону.";
    }
    if (sumRate) sumRate.textContent = room.priceFormatted;
    if (sumHours) sumHours.textContent = `${currentHours} ч`;
    if (sumTotal) sumTotal.textContent = formatRub(total);

    document.querySelectorAll(".quick-chip").forEach((chip) => {
      chip.classList.toggle("is-active", Number(chip.dataset.hours) === currentHours);
    });
  }

  function initCalculator() {
    renderCalcRoomButtons();

    const slider = document.getElementById("hoursInput");
    const minus = document.getElementById("hoursMinus");
    const plus = document.getElementById("hoursPlus");
    const copyBtn = document.getElementById("copyBookingBtn");

    if (slider) {
      slider.addEventListener("input", () => {
        currentHours = Number(slider.value);
        updateCalculatorUI();
      });
    }

    if (minus) {
      minus.addEventListener("click", () => {
        if (currentHours > 1) {
          currentHours -= 1;
          updateCalculatorUI();
        }
      });
    }

    if (plus) {
      plus.addEventListener("click", () => {
        if (currentHours < 12) {
          currentHours += 1;
          updateCalculatorUI();
        }
      });
    }

    document.querySelectorAll(".quick-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        currentHours = Number(chip.dataset.hours);
        updateCalculatorUI();
      });
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        const room = ROOMS.find((r) => r.id === selectedRoomId) || ROOMS[0];
        const total = formatRub(room.price * currentHours);
        const text = `Спутник (Самара) — ${room.name}, ${room.capacityLabel}, ${pluralHours(currentHours)}, ориентировочно ${total}.`;
        copyText(text, "Расчёт скопирован");
      });
    }

    updateCalculatorUI();
  }

  // Переключатель отзывов
  let activeReview = 0;

  function renderReviews() {
    const tabsWrap = document.getElementById("reviewTabs");
    const prevBtn = document.getElementById("reviewPrev");
    const nextBtn = document.getElementById("reviewNext");
    if (!tabsWrap) return;

    tabsWrap.innerHTML = REVIEWS.map(
      (item, idx) => `
      <button
        type="button"
        class="review-tab${idx === activeReview ? " is-active" : ""}"
        role="tab"
        aria-selected="${idx === activeReview}"
        data-review-idx="${idx}"
      >${item.topic}</button>
    `
    ).join("");

    tabsWrap.querySelectorAll(".review-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        setReview(Number(tab.dataset.reviewIdx));
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        setReview((activeReview - 1 + REVIEWS.length) % REVIEWS.length);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        setReview((activeReview + 1) % REVIEWS.length);
      });
    }

    applyReviewContent(false);
  }

  function applyReviewContent(animate) {
    const item = REVIEWS[activeReview];
    const body = document.getElementById("reviewBody");
    const topicEl = document.getElementById("reviewTopic");
    const textEl = document.getElementById("reviewText");
    const counterEl = document.getElementById("reviewCounter");

    document.querySelectorAll(".review-tab").forEach((tab, idx) => {
      const isAct = idx === activeReview;
      tab.classList.toggle("is-active", isAct);
      tab.setAttribute("aria-selected", String(isAct));
    });

    const swap = () => {
      if (topicEl) topicEl.textContent = item.topic;
      if (textEl) textEl.textContent = item.text;
      if (counterEl) counterEl.textContent = `${activeReview + 1} / ${REVIEWS.length}`;
      if (body) body.classList.remove("is-switching");
    };

    if (animate && body && !reducedMotion) {
      body.classList.add("is-switching");
      setTimeout(swap, 150);
    } else {
      swap();
    }
  }

  function setReview(idx) {
    if (idx === activeReview) return;
    activeReview = idx;
    applyReviewContent(true);
  }

  // Кнопки копирования
  function initCopyButtons() {
    document.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        copyText(btn.dataset.copy, btn.dataset.copyLabel || "Скопировано");
      });
    });
  }

  renderRooms("all");
  initRoomFilter();
  initCalculator();
  renderReviews();
  initCopyButtons();
  initMobileMenu();
  initScrollUI();
  initHeroGlow();
  initReveal();
})();
