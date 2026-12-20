(() => {
  'use strict';

  const SERVICES = [
    {
      id: 'mats',
      category: 'extra',
      categoryLabel: 'Доп. уход',
      name: 'Удаление колтунов (легкие/средние/сложные)',
      priceLabel: '200 ₽',
      priceValue: 200
    },
    {
      id: 'ozone',
      category: 'extra',
      categoryLabel: 'Доп. уход',
      name: 'Озоновая ванна с гидромассажем к комплексу',
      priceLabel: '550 ₽',
      priceValue: 550
    },
    {
      id: 'cat-long-refresh',
      category: 'cats',
      categoryLabel: 'Кошки',
      name: 'Мне просто освежиться - Кошки длинношерстные',
      priceLabel: '2 400 ₽',
      priceValue: 2400
    },
    {
      id: 'cat-long-clean',
      category: 'cats',
      categoryLabel: 'Кошки',
      name: 'Лишнего не надо - Кошки длинношерстные',
      priceLabel: '3 700 ₽',
      priceValue: 3700
    },
    {
      id: 'cat-short-shed',
      category: 'cats',
      categoryLabel: 'Кошки',
      name: 'Ни пуха, ни шерсти - Кошки короткошерстные',
      priceLabel: '3 000 ₽',
      priceValue: 3000
    },
    {
      id: 'corgi-paws',
      category: 'dogs',
      categoryLabel: 'Собаки',
      name: 'Лапки в порядке - Вельш-корги',
      priceLabel: '2 200 ₽',
      priceValue: 2200
    },
    {
      id: 'corgi-shed',
      category: 'dogs',
      categoryLabel: 'Собаки',
      name: 'Ни пуха, ни шерсти - Вельш-корги',
      priceLabel: '3 200 ₽',
      priceValue: 3200
    },
    {
      id: 'border-shed',
      category: 'dogs',
      categoryLabel: 'Собаки',
      name: 'Ни пуха, ни шерсти - Бордер колли',
      priceLabel: '6 300 ₽',
      priceValue: 6300
    }
  ];

  const REVIEWS = [
    {
      topic: 'Стрижка собаки',
      text: 'Хозяева остались в восторге от качества груминга: мастер с любовью отнеслась к питомцу, внимательно учла пожелания по стрижке, а удобное расположение в центре позволяет заняться своими делами во время процедуры.'
    },
    {
      topic: 'Запись и уход за крупной собакой',
      text: 'Посетители отметили быстрый подбор удобного времени администратором, чёткую работу грумера и то, что питомец вышел после процедур чистым и довольным.'
    },
    {
      topic: 'Экспресс-линька',
      text: 'Владельцы собак с густым подшёрстком хвалят деликатный подход к характеру животного, тщательное выдувание пуха, мягкую шерсть после ухода и отправку фотоотчёта.'
    }
  ];

  const formatPrice = (num) =>
    `${new Intl.NumberFormat('ru-RU').format(num)} ₽`;

  const state = {
    filter: 'all',
    selected: new Set(),
    reviewIndex: 0
  };

  /* Toast */
  const toastEl = document.getElementById('toast');
  const toastTextEl = document.getElementById('toastText');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl || !toastTextEl) return;
    toastTextEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  async function copyText(text, message) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      showToast(message || 'Скопировано');
    } catch {
      showToast('Не удалось скопировать');
    }
  }

  /* Прогресс скролла */
  const scrollProgress = document.getElementById('scrollProgress');
  function updateScrollProgress() {
    if (!scrollProgress) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    scrollProgress.style.width = `${pct}%`;
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  /* Мягкий блик в hero за курсором (только десктоп и без reduced-motion) */
  const hero = document.getElementById('hero');
  const heroGlow = document.getElementById('heroGlow');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (hero && heroGlow && !reducedMotion && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      heroGlow.style.left = `${x}%`;
      heroGlow.style.top = `${y}%`;
    });
  }

  /* Scroll-reveal с лёгким stagger */
  const revealEls = document.querySelectorAll('.reveal');
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = Number(entry.target.getAttribute('data-delay') || 0);
          setTimeout(() => {
            entry.target.classList.add('is-visible');
          }, delay);
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* Услуги и Лист записи */
  const servicesGrid = document.getElementById('servicesGrid');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const sheetList = document.getElementById('sheetList');
  const sheetTotal = document.getElementById('sheetTotal');
  const selectedCount = document.getElementById('selectedCount');
  const copySheetBtn = document.getElementById('copySheetBtn');
  const clearSheetBtn = document.getElementById('clearSheetBtn');

  function renderServices() {
    if (!servicesGrid) return;
    const items =
      state.filter === 'all'
        ? SERVICES
        : SERVICES.filter((item) => item.category === state.filter);

    servicesGrid.innerHTML = items
      .map((item) => {
        const isSelected = state.selected.has(item.id);
        return `
          <article class="service-card${isSelected ? ' is-selected' : ''}" data-service-id="${item.id}">
            <div>
              <div class="service-card__top">
                <span class="service-card__cat">${item.categoryLabel}</span>
              </div>
              <h3 class="service-card__title">${item.name}</h3>
            </div>
            <div class="service-card__foot">
              <span class="service-card__price tabular">${item.priceLabel}</span>
              <button class="service-toggle" type="button" data-toggle="${item.id}" aria-pressed="${isSelected ? 'true' : 'false'}">
                ${isSelected ? 'В листе' : 'Добавить'}
              </button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderSheet() {
    const selectedItems = SERVICES.filter((s) => state.selected.has(s.id));
    const total = selectedItems.reduce((sum, s) => sum + s.priceValue, 0);

    if (selectedCount) selectedCount.textContent = String(selectedItems.length);
    if (sheetTotal) sheetTotal.textContent = formatPrice(total);
    if (copySheetBtn) copySheetBtn.disabled = selectedItems.length === 0;
    if (clearSheetBtn) clearSheetBtn.hidden = selectedItems.length === 0;

    if (!sheetList) return;
    if (selectedItems.length === 0) {
      sheetList.innerHTML =
        '<p class="booking-sheet__empty">Отметьте процедуры в списке слева — мы посчитаем сумму и подготовим текст для записи.</p>';
      return;
    }

    sheetList.innerHTML = `<ul class="sheet-items">${selectedItems
      .map(
        (item) => `
        <li class="sheet-item">
          <span class="sheet-item__name">${item.name}</span>
          <span class="sheet-item__right">
            <span class="sheet-item__price tabular">${item.priceLabel}</span>
            <button class="sheet-item__remove" type="button" data-remove="${item.id}" aria-label="Убрать ${item.name}">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </button>
          </span>
        </li>`
      )
      .join('')}</ul>`;
  }

  function toggleService(id) {
    if (state.selected.has(id)) {
      state.selected.delete(id);
    } else {
      state.selected.add(id);
      showToast('Добавлено в лист записи');
    }
    renderServices();
    renderSheet();
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-filter') || 'all';
      if (state.filter === next) return;
      state.filter = next;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderServices();
    });
  });

  if (servicesGrid) {
    servicesGrid.addEventListener('click', (e) => {
      const toggle = e.target.closest('[data-toggle]');
      if (!toggle) return;
      toggleService(toggle.getAttribute('data-toggle'));
    });
  }

  if (sheetList) {
    sheetList.addEventListener('click', (e) => {
      const removeBtn = e.target.closest('[data-remove]');
      if (!removeBtn) return;
      state.selected.delete(removeBtn.getAttribute('data-remove'));
      renderServices();
      renderSheet();
    });
  }

  if (clearSheetBtn) {
    clearSheetBtn.addEventListener('click', () => {
      state.selected.clear();
      renderServices();
      renderSheet();
      showToast('Лист записи очищен');
    });
  }

  if (copySheetBtn) {
    copySheetBtn.addEventListener('click', () => {
      const selectedItems = SERVICES.filter((s) => state.selected.has(s.id));
      if (!selectedItems.length) return;
      const total = selectedItems.reduce((sum, s) => sum + s.priceValue, 0);
      const lines = [
        'Здравствуйте! Хочу записаться в студию «Трава»:',
        ...selectedItems.map((i) => `— ${i.name} (${i.priceLabel})`),
        `Итого ориентировочно: ${formatPrice(total)}`
      ];
      copyText(lines.join('\n'), 'Список услуг скопирован');
    });
  }

  renderServices();
  renderSheet();

  /* Переключение отзывов */
  const reviewCard = document.getElementById('reviewCard');
  const reviewTopic = document.getElementById('reviewTopic');
  const reviewText = document.getElementById('reviewText');
  const reviewCounter = document.getElementById('reviewCounter');
  const reviewTabs = document.querySelectorAll('.review-tab');
  const prevReviewBtn = document.getElementById('prevReview');
  const nextReviewBtn = document.getElementById('nextReview');

  function setReview(index) {
    const normalized = (index + REVIEWS.length) % REVIEWS.length;
    state.reviewIndex = normalized;
    const item = REVIEWS[normalized];

    reviewTabs.forEach((tab, idx) => {
      const active = idx === normalized;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    if (reviewCard && !reducedMotion) {
      reviewCard.classList.add('is-switching');
      setTimeout(() => {
        if (reviewTopic) reviewTopic.textContent = item.topic;
        if (reviewText) reviewText.textContent = item.text;
        if (reviewCounter) reviewCounter.textContent = `${normalized + 1} / ${REVIEWS.length}`;
        reviewCard.classList.remove('is-switching');
      }, 150);
    } else {
      if (reviewTopic) reviewTopic.textContent = item.topic;
      if (reviewText) reviewText.textContent = item.text;
      if (reviewCounter) reviewCounter.textContent = `${normalized + 1} / ${REVIEWS.length}`;
    }
  }

  reviewTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      setReview(Number(tab.getAttribute('data-review') || 0));
    });
  });

  if (prevReviewBtn) {
    prevReviewBtn.addEventListener('click', () => setReview(state.reviewIndex - 1));
  }
  if (nextReviewBtn) {
    nextReviewBtn.addEventListener('click', () => setReview(state.reviewIndex + 1));
  }

  /* Кнопки копирования телефона/адреса */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      copyText(btn.getAttribute('data-copy') || '', btn.getAttribute('data-toast') || 'Скопировано');
    });
  });
})();
