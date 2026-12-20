(() => {
  'use strict';

  const PHONE_DISPLAY = '+7 995 271-27-94';
  const CATEGORY_LABELS = {
    all: 'Все',
    bouquets: 'Сборные букеты',
    roses: 'Розы',
    chrys: 'Хризантемы',
    flowers: 'Другие цветы',
  };

  const SERVICES = [
    { id: 'chrys-kennedy', name: 'Хризантема "Кеннеди"', price: '2 000 ₽', numeric: 2000, category: 'chrys' },
    { id: '101-rose', name: '101 роза', price: null, numeric: null, category: 'roses' },
    { id: 'mattiola-white', name: 'Маттиола белая', price: '3 400 ₽', numeric: 3400, category: 'flowers' },
    { id: 'explorer', name: 'Эксплорер', price: '2 600 ₽', numeric: 2600, category: 'roses' },
    { id: 'chrys-makhrovaya', name: 'Хризантема махровая', price: '2 300 ₽', numeric: 2300, category: 'chrys' },
    { id: 'orchid', name: 'Орхидея', price: '2 500 ₽', numeric: 2500, category: 'flowers' },
    { id: 'eustoma', name: 'Эустома', price: '3 250 ₽', numeric: 3250, category: 'flowers' },
    { id: 'misty', name: 'Мисти', price: '3 300 ₽', numeric: 3300, category: 'flowers' },
    { id: 'lily-white', name: 'Лилия белая', price: '2 850 ₽', numeric: 2850, category: 'flowers' },
    { id: 'alstroemeria', name: 'Альстромерия', price: '2 300 ₽', numeric: 2300, category: 'flowers' },
    { id: 'bouquet-pink-dream', name: 'Сборный букет "Розовая мечта"', price: '4 500 ₽', numeric: 4500, category: 'bouquets' },
    { id: 'bouquet-cornflower', name: 'Сборный букет "Васильковое поле"', price: '3 500 ₽', numeric: 3500, category: 'bouquets' },
    { id: 'bouquet-tender-cloud', name: 'Сборный букет "Нежное облако"', price: '4 250 ₽', numeric: 4250, category: 'bouquets' },
    { id: 'bouquet-turquoise', name: 'Сборный букет "Бирюзовый жемчуг"', price: '2 700 ₽', numeric: 2700, category: 'bouquets' },
    { id: 'gypsophila-basket', name: 'Гипсофила в корзинке', price: '1 300 ₽', numeric: 1300, category: 'flowers' },
    { id: 'chrys-spray', name: 'Хризантема кустовая', price: '300 ₽', numeric: 300, category: 'chrys' },
    { id: 'rose-ecuador-50', name: 'Роза Эквадор 50см', price: '200 ₽', numeric: 200, category: 'roses' },
    { id: 'rose-ecuador-60', name: 'Роза Эквадор 60см', price: '250 ₽', numeric: 250, category: 'roses' },
  ];

  const REVIEWS = [
    {
      topic: 'Подарочный букет',
      text: 'Покупательница заказывала букет на свадьбу: цветы оказались свежими, композиция получилась нежной и стильной, а сотрудники сработали оперативно.',
    },
    {
      topic: 'Подбор под бюджет',
      text: 'Несмотря на ограниченный бюджет, флорист собрал объёмный и красивый букет по очень приятной стоимости.',
    },
    {
      topic: 'Ассортимент и обслуживание',
      text: 'Гость отмечает огромный выбор цветов, доступные цены и вежливую, улыбчивую работу флориста.',
    },
  ];

  const state = {
    filter: 'all',
    search: '',
    order: new Map(),
    reviewIndex: 0,
  };

  const els = {
    scrollProgress: document.getElementById('scrollProgress'),
    siteHeader: document.getElementById('siteHeader'),
    hero: document.getElementById('hero'),
    heroGlow: document.getElementById('heroGlow'),
    marqueeTrack: document.getElementById('marqueeTrack'),
    catalogGrid: document.getElementById('catalogGrid'),
    catalogCount: document.getElementById('catalogCount'),
    catalogEmpty: document.getElementById('catalogEmpty'),
    catalogSearch: document.getElementById('catalogSearch'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
    filterPills: Array.from(document.querySelectorAll('.filter-pill')),
    orderSummaryBar: document.getElementById('orderSummaryBar'),
    barItemCount: document.getElementById('barItemCount'),
    barTotal: document.getElementById('barTotal'),
    headerOrderCount: document.getElementById('headerOrderCount'),
    openOrderBtn: document.getElementById('openOrderBtn'),
    openOrderFromBarBtn: document.getElementById('openOrderFromBarBtn'),
    closeOrderBtn: document.getElementById('closeOrderBtn'),
    orderBackdrop: document.getElementById('orderBackdrop'),
    orderDrawer: document.getElementById('orderDrawer'),
    orderListContainer: document.getElementById('orderListContainer'),
    orderTotalValue: document.getElementById('orderTotalValue'),
    orderPriceNote: document.getElementById('orderPriceNote'),
    copyOrderBtn: document.getElementById('copyOrderBtn'),
    clearOrderBtn: document.getElementById('clearOrderBtn'),
    reviewTabs: document.getElementById('reviewTabs'),
    reviewCard: document.getElementById('reviewCard'),
    reviewTopic: document.getElementById('reviewTopic'),
    reviewText: document.getElementById('reviewText'),
    reviewCounter: document.getElementById('reviewCounter'),
    prevReviewBtn: document.getElementById('prevReviewBtn'),
    nextReviewBtn: document.getElementById('nextReviewBtn'),
    toast: document.getElementById('toast'),
    toastText: document.getElementById('toastText'),
  };

  let toastTimer = null;

  function formatRub(value) {
    return `${new Intl.NumberFormat('ru-RU').format(value)} ₽`;
  }

  function showToast(message) {
    if (!els.toast || !els.toastText) return;
    els.toastText.textContent = message;
    els.toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      els.toast.hidden = true;
    }, 2400);
  }

  async function copyText(text, successMessage) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.focus();
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      showToast(successMessage);
    } catch {
      showToast('Не удалось скопировать');
    }
  }

  function initMarquee() {
    if (!els.marqueeTrack) return;
    const sample = [
      'Сборный букет "Розовая мечта"',
      '101 роза',
      'Маттиола белая',
      'Сборный букет "Нежное облако"',
      'Орхидея',
      'Эустома',
      'Сборный букет "Васильковое поле"',
      'Роза Эквадор 60см',
      'Гипсофила в корзинке',
    ];
    const items = [...sample, ...sample];
    els.marqueeTrack.innerHTML = items
      .map(
        (name) =>
          `<span class="marquee__item"><span>${escapeHtml(name)}</span><span class="marquee__sep" aria-hidden="true"></span></span>`
      )
      .join('');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getFilteredServices() {
    const q = state.search.trim().toLowerCase();
    return SERVICES.filter((item) => {
      const matchCat = state.filter === 'all' || item.category === state.filter;
      const matchQuery = !q || item.name.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }

  function renderCatalog() {
    const list = getFilteredServices();
    els.catalogCount.textContent = String(list.length);

    if (list.length === 0) {
      els.catalogGrid.innerHTML = '';
      els.catalogEmpty.hidden = false;
      return;
    }

    els.catalogEmpty.hidden = true;
    els.catalogGrid.innerHTML = list
      .map((item, idx) => {
        const qty = state.order.get(item.id) || 0;
        const priceHtml =
          item.price === null
            ? `<span class="product-card__price product-card__price--ask">Уточняйте по телефону</span>`
            : `<span class="product-card__price tabular">${escapeHtml(item.price)}</span>`;

        const actionHtml =
          qty > 0
            ? `<div class="qty-control" aria-label="Количество">
                <button type="button" data-action="dec" data-id="${item.id}" aria-label="Уменьшить количество">−</button>
                <span class="tabular">${qty}</span>
                <button type="button" data-action="inc" data-id="${item.id}" aria-label="Увеличить количество">+</button>
              </div>`
            : `<button class="add-btn" type="button" data-action="add" data-id="${item.id}">
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M8 3.2V12.8M3.2 8H12.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
                <span>В лист</span>
              </button>`;

        return `<article class="product-card${qty > 0 ? ' is-selected' : ''}" style="animation-delay:${Math.min(idx * 25, 220)}ms">
          <div class="product-card__head">
            <div>
              <div class="product-card__cat">${escapeHtml(CATEGORY_LABELS[item.category])}</div>
              <h3 class="product-card__name">${escapeHtml(item.name)}</h3>
            </div>
          </div>
          <div class="product-card__foot">
            ${priceHtml}
            ${actionHtml}
          </div>
        </article>`;
      })
      .join('');
  }

  function getOrderTotals() {
    let totalCount = 0;
    let totalSum = 0;
    let hasUnknownPrice = false;
    const rows = [];

    for (const [id, qty] of state.order.entries()) {
      const item = SERVICES.find((s) => s.id === id);
      if (!item || qty <= 0) continue;
      totalCount += qty;
      if (item.numeric === null) {
        hasUnknownPrice = true;
      } else {
        totalSum += item.numeric * qty;
      }
      rows.push({ item, qty });
    }

    return { totalCount, totalSum, hasUnknownPrice, rows };
  }

  function renderOrderState() {
    const { totalCount, totalSum, hasUnknownPrice, rows } = getOrderTotals();
    els.headerOrderCount.textContent = String(totalCount);

    if (totalCount > 0) {
      els.orderSummaryBar.hidden = false;
      els.barItemCount.textContent = String(totalCount);
      els.barTotal.textContent = hasUnknownPrice && totalSum === 0
        ? 'Уточнить по телефону'
        : hasUnknownPrice
          ? `${formatRub(totalSum)} + по телефону`
          : formatRub(totalSum);
    } else {
      els.orderSummaryBar.hidden = true;
    }

    els.orderTotalValue.textContent =
      hasUnknownPrice && totalSum === 0
        ? 'Уточняйте по телефону'
        : hasUnknownPrice
          ? `${formatRub(totalSum)} + уточнение`
          : formatRub(totalSum);
    els.orderPriceNote.hidden = !hasUnknownPrice;

    if (rows.length === 0) {
      els.orderListContainer.innerHTML = `<div class="order-empty">
        <p><strong>Лист заказа пока пуст</strong></p>
        <p>Добавьте цветы или букеты из каталога, чтобы удобно скопировать список для звонка.</p>
      </div>`;
      return;
    }

    els.orderListContainer.innerHTML = `<div class="order-list">${rows
      .map(({ item, qty }) => {
        const unitText = item.price === null ? 'Уточняйте по телефону' : `${item.price} / шт.`;
        const sumText = item.numeric === null ? 'По телефону' : formatRub(item.numeric * qty);
        return `<div class="order-item">
          <div class="order-item__top">
            <div>
              <p class="order-item__name">${escapeHtml(item.name)}</p>
              <span class="order-item__price${item.price === null ? ' order-item__price--ask' : ''} tabular">${escapeHtml(unitText)}</span>
            </div>
            <button class="order-item__remove" type="button" data-action="remove" data-id="${item.id}">Убрать</button>
          </div>
          <div class="order-item__bottom">
            <div class="qty-control">
              <button type="button" data-action="dec" data-id="${item.id}" aria-label="Уменьшить количество">−</button>
              <span class="tabular">${qty}</span>
              <button type="button" data-action="inc" data-id="${item.id}" aria-label="Увеличить количество">+</button>
            </div>
            <span class="order-item__sum tabular">${escapeHtml(sumText)}</span>
          </div>
        </div>`;
      })
      .join('')}</div>`;
  }

  function updateOrderQty(id, delta, absolute = null) {
    const current = state.order.get(id) || 0;
    const next = absolute !== null ? absolute : current + delta;
    if (next <= 0) {
      state.order.delete(id);
    } else {
      state.order.set(id, next);
    }
    renderCatalog();
    renderOrderState();
  }

  function openDrawer() {
    els.orderBackdrop.hidden = false;
    els.orderDrawer.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    els.orderBackdrop.hidden = true;
    els.orderDrawer.hidden = true;
    document.body.style.overflow = '';
  }

  function buildOrderText() {
    const { totalSum, hasUnknownPrice, rows } = getOrderTotals();
    if (rows.length === 0) return '';
    const lines = ['Заказ в Pink (Новосибирск, Красный проспект, 66):'];
    for (const { item, qty } of rows) {
      const priceText = item.numeric === null ? 'цена уточняется по телефону' : formatRub(item.numeric * qty);
      lines.push(`— ${item.name} × ${qty} (${priceText})`);
    }
    if (totalSum > 0) {
      lines.push(`Предварительная сумма: ${formatRub(totalSum)}${hasUnknownPrice ? ' (+ позиции без цены)' : ''}`);
    } else {
      lines.push('Итоговую стоимость уточнить по телефону.');
    }
    lines.push(`Телефон: ${PHONE_DISPLAY}`);
    return lines.join('\n');
  }

  function renderReviews(animate = false) {
    const review = REVIEWS[state.reviewIndex];
    const buttons = Array.from(els.reviewTabs.querySelectorAll('.review-tab'));
    buttons.forEach((btn, i) => {
      const active = i === state.reviewIndex;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    const apply = () => {
      els.reviewTopic.textContent = review.topic;
      els.reviewText.textContent = review.text;
      els.reviewCounter.textContent = `${state.reviewIndex + 1} / ${REVIEWS.length}`;
      els.reviewCard.classList.remove('is-switching');
    };

    if (!animate) {
      apply();
      return;
    }

    els.reviewCard.classList.add('is-switching');
    window.setTimeout(apply, 160);
  }

  function initReviews() {
    els.reviewTabs.innerHTML = REVIEWS.map(
      (r, i) =>
        `<button class="review-tab${i === 0 ? ' is-active' : ''}" type="button" role="tab" aria-selected="${i === 0}" data-review-idx="${i}">${escapeHtml(r.topic)}</button>`
    ).join('');
    renderReviews(false);

    els.reviewTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.review-tab');
      if (!btn) return;
      const idx = Number(btn.dataset.reviewIdx);
      if (idx === state.reviewIndex) return;
      state.reviewIndex = idx;
      renderReviews(true);
    });

    els.prevReviewBtn.addEventListener('click', () => {
      state.reviewIndex = (state.reviewIndex - 1 + REVIEWS.length) % REVIEWS.length;
      renderReviews(true);
    });

    els.nextReviewBtn.addEventListener('click', () => {
      state.reviewIndex = (state.reviewIndex + 1) % REVIEWS.length;
      renderReviews(true);
    });
  }

  function initScrollUI() {
    const updateScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));
      els.scrollProgress.style.transform = `scaleX(${ratio})`;
      els.siteHeader.classList.toggle('is-scrolled', scrollTop > 12);
    };

    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));

    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = Number(entry.target.dataset.revealDelay || 0);
          window.setTimeout(() => {
            entry.target.classList.add('is-visible');
          }, delay);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  function initHeroGlow() {
    if (!els.hero || !els.heroGlow) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    els.hero.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const rect = els.hero.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      els.heroGlow.style.left = `${x}px`;
      els.heroGlow.style.top = `${y}px`;
    });
  }

  function bindEvents() {
    els.filterPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        state.filter = pill.dataset.filter || 'all';
        els.filterPills.forEach((p) => {
          const active = p === pill;
          p.classList.toggle('is-active', active);
          p.setAttribute('aria-selected', String(active));
        });
        renderCatalog();
      });
    });

    els.catalogSearch.addEventListener('input', () => {
      state.search = els.catalogSearch.value;
      els.clearSearchBtn.hidden = !state.search.trim();
      renderCatalog();
    });

    els.clearSearchBtn.addEventListener('click', () => {
      state.search = '';
      els.catalogSearch.value = '';
      els.clearSearchBtn.hidden = true;
      els.catalogSearch.focus();
      renderCatalog();
    });

    els.resetFiltersBtn.addEventListener('click', () => {
      state.search = '';
      state.filter = 'all';
      els.catalogSearch.value = '';
      els.clearSearchBtn.hidden = true;
      els.filterPills.forEach((p) => {
        const active = p.dataset.filter === 'all';
        p.classList.toggle('is-active', active);
        p.setAttribute('aria-selected', String(active));
      });
      renderCatalog();
    });

    els.catalogGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const { action, id } = btn.dataset;
      if (action === 'add' || action === 'inc') {
        updateOrderQty(id, 1);
        if (action === 'add') {
          const item = SERVICES.find((s) => s.id === id);
          showToast(item ? `Добавлено: ${item.name}` : 'Добавлено в лист заказа');
        }
      } else if (action === 'dec') {
        updateOrderQty(id, -1);
      }
    });

    els.orderListContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const { action, id } = btn.dataset;
      if (action === 'inc') updateOrderQty(id, 1);
      if (action === 'dec') updateOrderQty(id, -1);
      if (action === 'remove') updateOrderQty(id, 0, 0);
    });

    els.openOrderBtn.addEventListener('click', openDrawer);
    els.openOrderFromBarBtn.addEventListener('click', openDrawer);
    els.closeOrderBtn.addEventListener('click', closeDrawer);
    els.orderBackdrop.addEventListener('click', closeDrawer);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !els.orderDrawer.hidden) {
        closeDrawer();
      }
    });

    els.copyOrderBtn.addEventListener('click', () => {
      const text = buildOrderText();
      if (!text) {
        showToast('Добавьте хотя бы одну позицию');
        return;
      }
      copyText(text, 'Лист заказа скопирован');
    });

    els.clearOrderBtn.addEventListener('click', () => {
      state.order.clear();
      renderCatalog();
      renderOrderState();
      showToast('Лист заказа очищен');
    });

    document.addEventListener('click', (e) => {
      const copyBtn = e.target.closest('[data-copy]');
      if (!copyBtn) return;
      copyText(copyBtn.dataset.copy, copyBtn.dataset.copyLabel || 'Скопировано');
    });
  }

  initMarquee();
  renderCatalog();
  renderOrderState();
  initReviews();
  initScrollUI();
  initHeroGlow();
  bindEvents();
})();
