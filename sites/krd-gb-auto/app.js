(() => {
  'use strict';

  const BUSINESS = {
    name: 'Gb-auto',
    phoneDisplay: '+7 918 678-39-78',
    phoneDigits: '79186783978',
    address: 'Бирюзовая улица, 1а, 1 этаж, Горхутор м-н, Прикубанский округ, Краснодар, 350900',
    sourceUrl: 'https://2gis.ru/krasnodar/firm/70000001025562511'
  };

  // Строго реальные услуги и цены из businesses-50.json
  const SERVICES = [
    {
      id: 'tire-r13',
      category: 'tire',
      categoryLabel: 'Шиномонтаж',
      shortLabel: 'Шиномонтаж R13 (4 колеса)',
      name: 'Шиномонтаж 4-х колес R13, включая балансировку, снятие и установку колес, проверку давления',
      price: 2000
    },
    {
      id: 'tire-r15',
      category: 'tire',
      categoryLabel: 'Шиномонтаж',
      shortLabel: 'Шиномонтаж R15 (4 колеса)',
      name: 'Шиномонтаж 4-х колес R15, включая балансировку, снятие и установку колес, проверку давления',
      price: 2200
    },
    {
      id: 'tire-r16',
      category: 'tire',
      categoryLabel: 'Шиномонтаж',
      shortLabel: 'Шиномонтаж R16 (4 колеса)',
      name: 'Шиномонтаж 4-х колес R16, включая балансировку, снятие и установку колес, проверку давления',
      price: 2400
    },
    {
      id: 'tire-r17',
      category: 'tire',
      categoryLabel: 'Шиномонтаж',
      shortLabel: 'Шиномонтаж R17 (4 колеса)',
      name: 'Шиномонтаж 4-х колес R17, включая балансировку, снятие и установку колес, проверку давления',
      price: 2600
    },
    {
      id: 'tire-r18',
      category: 'tire',
      categoryLabel: 'Шиномонтаж',
      shortLabel: 'Шиномонтаж R18 (4 колеса)',
      name: 'Шиномонтаж 4-х колес R18, включая балансировку, снятие и установку колес, проверку давления',
      price: 3000
    },
    {
      id: 'puncture-r15',
      category: 'puncture',
      categoryLabel: 'Проколы',
      shortLabel: 'Ремонт прокола R15',
      name: 'Ремонт прокола колеса R15 универсальным пластырем',
      price: 800
    },
    {
      id: 'puncture-r16',
      category: 'puncture',
      categoryLabel: 'Проколы',
      shortLabel: 'Ремонт прокола R16',
      name: 'Ремонт прокола колеса R16 универсальным пластырем',
      price: 850
    },
    {
      id: 'atf-no-filter',
      category: 'atf',
      categoryLabel: 'Масло АКПП',
      shortLabel: 'Масло АКПП без замены фильтра',
      name: 'Масло АКПП - замена методом слива и долива. Без замены фильтра',
      price: 1550
    },
    {
      id: 'atf-with-filter',
      category: 'atf',
      categoryLabel: 'Масло АКПП',
      shortLabel: 'Масло АКПП с заменой фильтра',
      name: 'Масло АКПП - замена методом слива и долива. Включена замена фильтра в поддоне.',
      price: 4800
    }
  ];

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const formatPrice = (value) => `${value.toLocaleString('ru-RU')} ₽`;

  // 1. Toast-уведомления
  const toastEl = document.getElementById('toast');
  const toastTextEl = document.getElementById('toastText');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl || !toastTextEl) return;
    toastTextEl.textContent = message;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  async function copyText(text, successMessage) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        textarea.remove();
      }
      showToast(successMessage);
    } catch {
      showToast('Не удалось скопировать автоматически');
    }
  }

  // 2. Прогресс-бар скролла
  const progressBar = document.getElementById('scrollProgressBar');
  function updateScrollProgress() {
    if (!progressBar) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
    progressBar.style.transform = `scaleX(${ratio})`;
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  window.addEventListener('resize', updateScrollProgress, { passive: true });
  updateScrollProgress();

  // 3. Деликатное свечение за курсором в hero-панели (только десктоп)
  const heroPanel = document.getElementById('heroPanel');
  if (heroPanel && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    heroPanel.addEventListener('pointermove', (event) => {
      const rect = heroPanel.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      heroPanel.style.setProperty('--pointer-x', `${x.toFixed(1)}%`);
      heroPanel.style.setProperty('--pointer-y', `${y.toFixed(1)}%`);
    });
  }

  // 4. Статус «Открыто / Закрыто» по графику Пн–Пт 09:00–18:00 (Краснодар UTC+3)
  function updateOpenStatus() {
    const pill = document.getElementById('openStatus');
    const text = document.getElementById('openStatusText');
    if (!pill || !text) return;

    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Moscow',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).formatToParts(now);

      const getPart = (type) => parts.find((p) => p.type === type)?.value || '';
      const weekday = getPart('weekday');
      const hour = parseInt(getPart('hour'), 10);
      const minute = parseInt(getPart('minute'), 10);
      const isWorkday = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(weekday);
      const totalMinutes = hour * 60 + minute;
      const isOpen = isWorkday && totalMinutes >= 9 * 60 && totalMinutes < 18 * 60;

      pill.dataset.open = isOpen ? 'true' : 'false';
      text.textContent = isOpen ? 'Сейчас открыто · до 18:00' : 'Сейчас закрыто · Пн–Пт 09:00–18:00';
    } catch {
      pill.dataset.open = 'unknown';
      text.textContent = 'Пн–Пт 09:00–18:00';
    }
  }
  updateOpenStatus();

  // 5. Staggered IntersectionObserver scroll-reveal с fallback
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-reveal');
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    revealItems.forEach((el, index) => {
      el.style.transitionDelay = `${Math.min(index % 3, 2) * 70}ms`;
      revealObserver.observe(el);
    });

    // Страховочный таймер на случай резкого скролла или нестандартного viewport
    window.setTimeout(() => {
      revealItems.forEach((el) => el.classList.add('is-visible'));
    }, 1800);
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  // 6. Подсветка активного пункта навигации
  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-section]'));
  const observedSections = navLinks
    .map((link) => document.getElementById(link.dataset.section))
    .filter(Boolean);

  if (observedSections.length && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.dataset.section === id);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );
    observedSections.forEach((sec) => navObserver.observe(sec));
  }

  // 7. Фильтрация прайс-листа
  const filterTabs = Array.from(document.querySelectorAll('.filter-tab'));
  const serviceRows = Array.from(document.querySelectorAll('.service-row'));

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;
      filterTabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', String(active));
      });
      serviceRows.forEach((row) => {
        const show = filter === 'all' || row.dataset.category === filter;
        row.classList.toggle('is-hidden', !show);
      });
    });
  });

  // 8. Интерактивный расчёт сметы по реальному прайсу
  const selectedIds = new Set();
  const calcChoicesEl = document.getElementById('calcChoices');
  const calcSelectedListEl = document.getElementById('calcSelectedList');
  const calcTotalEl = document.getElementById('calcTotal');
  const clearCalcBtn = document.getElementById('clearCalcBtn');
  const calcWhatsappBtn = document.getElementById('calcWhatsappBtn');
  const copyCalcBtn = document.getElementById('copyCalcBtn');

  function renderCalcChoices() {
    if (!calcChoicesEl) return;
    calcChoicesEl.innerHTML = SERVICES.map((service) => `
      <button type="button" class="calc-option" data-calc-id="${service.id}" aria-pressed="false">
        <div class="calc-option__top">
          <span class="calc-option__cat">${service.categoryLabel}</span>
          <span class="calc-option__check" aria-hidden="true">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </span>
        </div>
        <span class="calc-option__name">${service.shortLabel}</span>
        <span class="calc-option__price tabular">${formatPrice(service.price)}</span>
      </button>
    `).join('');

    calcChoicesEl.querySelectorAll('.calc-option').forEach((btn) => {
      btn.addEventListener('click', () => toggleService(btn.dataset.calcId));
    });
  }

  function buildEstimateText() {
    const chosen = SERVICES.filter((s) => selectedIds.has(s.id));
    if (!chosen.length) {
      return `Здравствуйте! Хочу уточнить стоимость и запись в ${BUSINESS.name}.`;
    }
    const total = chosen.reduce((sum, item) => sum + item.price, 0);
    const lines = chosen.map((item) => `— ${item.shortLabel}: ${formatPrice(item.price)}`);
    return [
      `Здравствуйте! Предварительный расчёт для ${BUSINESS.name} (по прайсу 2ГИС):`,
      ...lines,
      `Итого: ${formatPrice(total)}`,
      'Подскажите, пожалуйста, свободное время для записи.'
    ].join('\n');
  }

  function syncSelectionUI(bumpTotal) {
    const chosen = SERVICES.filter((s) => selectedIds.has(s.id));
    const total = chosen.reduce((sum, item) => sum + item.price, 0);

    // Кнопки в прайсе
    document.querySelectorAll('.add-btn[data-toggle-id]').forEach((btn) => {
      const id = btn.dataset.toggleId;
      const active = selectedIds.has(id);
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-pressed', String(active));
      const label = btn.querySelector('.add-btn__label');
      if (label) label.textContent = active ? 'Добавлено' : 'В расчёт';
      const row = btn.closest('.service-row');
      if (row) row.classList.toggle('is-selected', active);
    });

    // Карточки в калькуляторе
    document.querySelectorAll('.calc-option[data-calc-id]').forEach((btn) => {
      const active = selectedIds.has(btn.dataset.calcId);
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    // Выбранный список
    if (calcSelectedListEl) {
      if (!chosen.length) {
        calcSelectedListEl.innerHTML = '<p class="calc-empty">Пока ничего не выбрано. Нажмите на услугу слева или в прайсе выше.</p>';
      } else {
        calcSelectedListEl.innerHTML = chosen.map((item) => `
          <div class="calc-item">
            <span class="calc-item__name">${item.shortLabel}</span>
            <span class="calc-item__price tabular">${formatPrice(item.price)}</span>
          </div>
        `).join('');
      }
    }

    if (calcTotalEl) {
      calcTotalEl.textContent = formatPrice(total);
      if (bumpTotal && !prefersReducedMotion) {
        calcTotalEl.classList.remove('is-bump');
        void calcTotalEl.offsetWidth;
        calcTotalEl.classList.add('is-bump');
        window.setTimeout(() => calcTotalEl.classList.remove('is-bump'), 220);
      }
    }

    if (clearCalcBtn) {
      clearCalcBtn.hidden = chosen.length === 0;
    }

    if (calcWhatsappBtn) {
      const text = encodeURIComponent(buildEstimateText());
      calcWhatsappBtn.href = `https://wa.me/${BUSINESS.phoneDigits}?text=${text}`;
    }
  }

  function toggleService(id) {
    if (selectedIds.has(id)) {
      selectedIds.delete(id);
    } else {
      selectedIds.add(id);
    }
    syncSelectionUI(true);
  }

  document.querySelectorAll('.add-btn[data-toggle-id]').forEach((btn) => {
    btn.addEventListener('click', () => toggleService(btn.dataset.toggleId));
  });

  if (clearCalcBtn) {
    clearCalcBtn.addEventListener('click', () => {
      selectedIds.clear();
      syncSelectionUI(true);
      showToast('Расчёт очищен');
    });
  }

  if (copyCalcBtn) {
    copyCalcBtn.addEventListener('click', () => {
      copyText(buildEstimateText(), selectedIds.size ? 'Расчёт скопирован' : 'Текст запроса скопирован');
    });
  }

  renderCalcChoices();
  syncSelectionUI(false);

  // 9. Кнопки копирования адреса и телефона
  const copyAddressBtn = document.getElementById('copyAddressBtn');
  if (copyAddressBtn) {
    copyAddressBtn.addEventListener('click', () => {
      copyText(BUSINESS.address, 'Адрес скопирован');
    });
  }

  const copyPhoneBtn = document.getElementById('copyPhoneBtn');
  if (copyPhoneBtn) {
    copyPhoneBtn.addEventListener('click', () => {
      copyText(BUSINESS.phoneDisplay, 'Телефон скопирован');
    });
  }
})();
