(() => {
  'use strict';

  const SERVICES = [
    {
      id: 'face-classic',
      name: 'Классический массаж лица и зоны декольте',
      price: '1 400 ₽',
      category: 'face',
      categoryLabel: 'Лицо',
      amount: 1400,
      isRange: false
    },
    {
      id: 'face-course',
      name: 'Курс из 10 сеансов на массаж лица и зоны декольте со скидкой',
      price: '12 000 ₽',
      category: 'face',
      categoryLabel: 'Лицо',
      amount: 12000,
      isRange: false
    },
    {
      id: 'back-women',
      name: 'Массаж спины и швз (женщины)',
      price: '1 500 ₽',
      category: 'back',
      categoryLabel: 'Спина и ШВЗ',
      amount: 1500,
      isRange: false
    },
    {
      id: 'back-men',
      name: 'Массаж спины и швз (мужчины)',
      price: '3 200 ₽',
      category: 'back',
      categoryLabel: 'Спина и ШВЗ',
      amount: 3200,
      isRange: false
    },
    {
      id: 'cupping',
      name: 'Баночно-вакуумный массаж',
      price: '1 000 ₽',
      category: 'body',
      categoryLabel: 'Тело',
      amount: 1000,
      isRange: false
    },
    {
      id: 'certificate',
      name: 'Подарочные сертификаты на массаж',
      price: '2 000–40 000 ₽',
      category: 'gift',
      categoryLabel: 'Сертификаты',
      amount: 2000,
      maxAmount: 40000,
      isRange: true
    },
    {
      id: 'relax-women',
      name: 'Массаж расслабляющий на все тело (женщины)',
      price: '2 500 ₽',
      category: 'body',
      categoryLabel: 'Тело',
      amount: 2500,
      isRange: false
    }
  ];

  const REVIEWS = [
    {
      topic: 'Расслабляющий массаж',
      text: 'Посетительница отметила очень качественный расслабляющий массаж тела, позволивший отвлечься от рутины, а также комфортную и уютную обстановку студии.'
    },
    {
      topic: 'Проработка спины и ШВЗ',
      text: 'Гостья рассказала, что мастер качественно промяла шейно-воротниковую зону и поясницу, после чего появилось ощущение лёгкости.'
    },
    {
      topic: 'Сервис и онлайн-запись',
      text: 'Клиент похвалил чистоту и уют кабинета, удобную онлайн-запись без задержек и хорошее соотношение цены и качества массажа.'
    }
  ];

  const state = {
    filter: 'all',
    search: '',
    selectedIds: new Set(),
    reviewIndex: 0
  };

  // Elements
  const scrollProgress = document.getElementById('scrollProgress');
  const siteHeader = document.getElementById('siteHeader');
  const navToggle = document.getElementById('navToggle');
  const mobileNav = document.getElementById('mobileNav');
  const hero = document.getElementById('hero');
  const heroGlow = document.getElementById('heroGlow');
  const servicesList = document.getElementById('servicesList');
  const serviceSearch = document.getElementById('serviceSearch');
  const clearSearch = document.getElementById('clearSearch');
  const filterPills = document.querySelectorAll('.filter-pill');

  const bookingCount = document.getElementById('bookingCount');
  const bookingEmpty = document.getElementById('bookingEmpty');
  const bookingItems = document.getElementById('bookingItems');
  const bookingTotal = document.getElementById('bookingTotal');
  const bookingSum = document.getElementById('bookingSum');
  const bookingNote = document.getElementById('bookingNote');
  const clearSheet = document.getElementById('clearSheet');
  const copyBooking = document.getElementById('copyBooking');
  const mobileSheetBar = document.getElementById('mobileSheetBar');
  const mobileBarCount = document.getElementById('mobileBarCount');
  const mobileBarSum = document.getElementById('mobileBarSum');

  const reviewCard = document.getElementById('reviewCard');
  const reviewTopic = document.getElementById('reviewTopic');
  const reviewText = document.getElementById('reviewText');
  const reviewCounter = document.getElementById('reviewCounter');
  const reviewTabs = document.querySelectorAll('.review-tab');
  const prevReview = document.getElementById('prevReview');
  const nextReview = document.getElementById('nextReview');

  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toastText');
  let toastTimer = null;

  function formatRub(value) {
    return `${value.toLocaleString('ru-RU')} ₽`;
  }

  function pluralServices(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return `${n} процедура`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return `${n} процедуры`;
    return `${n} процедур`;
  }

  function showToast(message) {
    toastText.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  async function copyText(text, label) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(label || 'Скопировано');
    } catch {
      showToast('Не удалось скопировать');
    }
  }

  // Scroll progress & sticky header
  function handleScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    scrollProgress.style.width = `${pct}%`;
    siteHeader.classList.toggle('is-scrolled', scrollTop > 12);
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // Mobile menu
  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', () => {
      const open = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!open));
      mobileNav.hidden = open;
    });
    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        mobileNav.hidden = true;
      });
    });
  }

  // Subtle hero cursor glow on desktop
  if (hero && heroGlow && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      heroGlow.style.left = `${e.clientX - rect.left}px`;
      heroGlow.style.top = `${e.clientY - rect.top}px`;
      heroGlow.style.opacity = '1';
    });
    hero.addEventListener('pointerleave', () => {
      heroGlow.style.opacity = '0';
    });
  }

  // Scroll reveal
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  // Services render
  function getFilteredServices() {
    const q = state.search.trim().toLowerCase();
    return SERVICES.filter((item) => {
      const matchesCat = state.filter === 'all' || item.category === state.filter;
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q) ||
        item.price.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }

  function renderServices() {
    const filtered = getFilteredServices();
    if (!filtered.length) {
      servicesList.innerHTML =
        '<div class="services-empty">По вашему запросу ничего не найдено. Попробуйте изменить поиск или категорию.</div>';
      return;
    }

    servicesList.innerHTML = filtered
      .map((s) => {
        const added = state.selectedIds.has(s.id);
        return `
          <article class="service-card ${added ? 'is-selected' : ''}">
            <div class="service-card__info">
              <span class="service-card__cat">${s.categoryLabel}</span>
              <h3 class="service-card__name">${s.name}</h3>
              <div class="service-card__price tabular">${s.price}</div>
            </div>
            <button
              class="service-toggle ${added ? 'is-added' : ''}"
              type="button"
              data-service-id="${s.id}"
              aria-pressed="${added}"
            >
              ${
                added
                  ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>В списке'
                  : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Добавить'
              }
            </button>
          </article>
        `;
      })
      .join('');
  }

  function renderBookingSheet() {
    const selected = SERVICES.filter((s) => state.selectedIds.has(s.id));
    const count = selected.length;

    if (!count) {
      bookingCount.textContent = 'Ничего не выбрано';
      bookingEmpty.hidden = false;
      bookingItems.hidden = true;
      bookingTotal.hidden = true;
      bookingNote.hidden = true;
      clearSheet.hidden = true;
      copyBooking.hidden = true;
      mobileSheetBar.hidden = true;
      return;
    }

    const totalMin = selected.reduce((sum, s) => sum + s.amount, 0);
    const hasRange = selected.some((s) => s.isRange);
    const totalLabel = hasRange ? `от ${formatRub(totalMin)}` : formatRub(totalMin);

    bookingCount.textContent = `Выбрано: ${pluralServices(count)}`;
    bookingEmpty.hidden = true;
    bookingItems.hidden = false;
    bookingTotal.hidden = false;
    clearSheet.hidden = false;
    copyBooking.hidden = false;

    bookingItems.innerHTML = selected
      .map(
        (s) => `
        <li class="booking-item">
          <div>
            <span class="booking-item__name">${s.name}</span>
            <span class="booking-item__price tabular">${s.price}</span>
          </div>
          <button class="booking-item__remove" type="button" data-remove-id="${s.id}" aria-label="Убрать ${s.name}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
        </li>
      `
      )
      .join('');

    bookingSum.textContent = totalLabel;
    if (hasRange) {
      bookingNote.textContent = 'В списке есть подарочный сертификат (2 000–40 000 ₽) — итоговая сумма зависит от выбранного номинала.';
      bookingNote.hidden = false;
    } else {
      bookingNote.textContent = 'Оплата в студии: наличный расчёт или перевод с карты.';
      bookingNote.hidden = false;
    }

    mobileBarCount.textContent = pluralServices(count);
    mobileBarSum.textContent = totalLabel;
    mobileSheetBar.hidden = false;
  }

  servicesList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-service-id]');
    if (!btn) return;
    const id = btn.dataset.serviceId;
    if (state.selectedIds.has(id)) {
      state.selectedIds.delete(id);
    } else {
      state.selectedIds.add(id);
      const item = SERVICES.find((s) => s.id === id);
      if (item) showToast('Добавлено в лист записи');
    }
    renderServices();
    renderBookingSheet();
  });

  bookingItems.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove-id]');
    if (!btn) return;
    state.selectedIds.delete(btn.dataset.removeId);
    renderServices();
    renderBookingSheet();
  });

  clearSheet.addEventListener('click', () => {
    state.selectedIds.clear();
    renderServices();
    renderBookingSheet();
  });

  copyBooking.addEventListener('click', () => {
    const selected = SERVICES.filter((s) => state.selectedIds.has(s.id));
    if (!selected.length) return;
    const totalMin = selected.reduce((sum, s) => sum + s.amount, 0);
    const hasRange = selected.some((s) => s.isRange);
    const lines = [
      'Здравствуйте! Хочу записаться в Студию массажа (Эльмаш):',
      ...selected.map((s) => `— ${s.name} (${s.price})`),
      `Ориентировочно: ${hasRange ? 'от ' : ''}${formatRub(totalMin)}`
    ];
    copyText(lines.join('\n'), 'Список процедур скопирован');
  });

  // Search & filters
  serviceSearch.addEventListener('input', () => {
    state.search = serviceSearch.value;
    clearSearch.hidden = !state.search;
    renderServices();
  });

  clearSearch.addEventListener('click', () => {
    serviceSearch.value = '';
    state.search = '';
    clearSearch.hidden = true;
    serviceSearch.focus();
    renderServices();
  });

  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      state.filter = pill.dataset.filter;
      filterPills.forEach((p) => {
        const active = p === pill;
        p.classList.toggle('is-active', active);
        p.setAttribute('aria-selected', String(active));
      });
      renderServices();
    });
  });

  // Reviews switcher
  function setReview(index) {
    const nextIdx = (index + REVIEWS.length) % REVIEWS.length;
    if (nextIdx === state.reviewIndex && !reviewCard.classList.contains('is-switching')) {
      return;
    }
    state.reviewIndex = nextIdx;
    reviewCard.classList.add('is-switching');

    setTimeout(() => {
      const r = REVIEWS[state.reviewIndex];
      reviewTopic.textContent = r.topic;
      reviewText.textContent = r.text;
      reviewCounter.textContent = `${state.reviewIndex + 1} / ${REVIEWS.length}`;
      reviewTabs.forEach((tab, idx) => {
        const active = idx === state.reviewIndex;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
      });
      reviewCard.classList.remove('is-switching');
    }, 150);
  }

  reviewTabs.forEach((tab) => {
    tab.addEventListener('click', () => setReview(Number(tab.dataset.review)));
  });

  prevReview.addEventListener('click', () => setReview(state.reviewIndex - 1));
  nextReview.addEventListener('click', () => setReview(state.reviewIndex + 1));

  // Copy buttons
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      copyText(btn.dataset.copy, btn.dataset.label || 'Скопировано');
    });
  });

  // Init
  renderServices();
  renderBookingSheet();
})();
