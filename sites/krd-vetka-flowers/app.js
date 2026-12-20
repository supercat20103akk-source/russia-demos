(() => {
  'use strict';

  const BOUQUETS = [
    { id: 1, name: 'Большой букет кустовых пионовидных роз', price: 8950, priceText: '8 950 ₽', isRose: true, tag: 'Пионовидные розы', accent: 'wine' },
    { id: 2, name: 'Яркий букет кустовых роз', price: 3350, priceText: '3 350 ₽', isRose: true, tag: 'Кустовые розы', accent: 'sage' },
    { id: 3, name: 'Букет нежных кустовых роз', price: 2400, priceText: '2 400 ₽', isRose: true, tag: 'Кустовые розы', accent: 'sage' },
    { id: 4, name: 'Огромный букет кустовых роз', price: 7050, priceText: '7 050 ₽', isRose: true, tag: 'Крупный букет', accent: 'wine' },
    { id: 5, name: 'Букет для девушки', price: 3450, priceText: '3 450 ₽', isRose: false, tag: 'Сборный букет', accent: 'sage' },
    { id: 6, name: 'Букет из пионовидных роз и хризантем', price: 2450, priceText: '2 450 ₽', isRose: true, tag: 'Розы и хризантемы', accent: 'wine' },
    { id: 7, name: 'Пышный букет из альстромерий', price: 2850, priceText: '2 850 ₽', isRose: false, tag: 'Альстромерии', accent: 'sage' },
    { id: 8, name: 'Букет с голубой гортензией', price: 1950, priceText: '1 950 ₽', isRose: false, tag: 'Гортензия', accent: 'sage' }
  ];

  const REVIEWS = [
    {
      topic: 'Подбор букета и доставка',
      text: 'Отмечают быстрые ответы, помощь в подборе букета под бюджет, хороший ассортимент, свежие цветы и удобный дистанционный заказ с доставкой.'
    },
    {
      topic: 'Работа флориста и упаковка',
      text: 'Хвалят отзывчивого флориста, быстрое оформление заказа, учёт пожеланий при согласовании и удобную упаковку для перевозки.'
    }
  ];

  const state = {
    filter: 'all',
    search: '',
    sort: 'default',
    cart: new Map(),
    reviewIdx: 0
  };

  const els = {
    scrollProgress: document.getElementById('scrollProgress'),
    hero: document.getElementById('hero'),
    heroGlow: document.getElementById('heroGlow'),
    bouquetGrid: document.getElementById('bouquetGrid'),
    emptyState: document.getElementById('emptyState'),
    catalogCount: document.getElementById('catalogCount'),
    searchInput: document.getElementById('searchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    filterChips: document.getElementById('filterChips'),
    sortSelect: document.getElementById('sortSelect'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
    emptyResetBtn: document.getElementById('emptyResetBtn'),
    orderPanel: document.getElementById('orderPanel'),
    orderBackdrop: document.getElementById('orderBackdrop'),
    openOrderBtn: document.getElementById('openOrderBtn'),
    closeOrderBtn: document.getElementById('closeOrderBtn'),
    headerOrderCount: document.getElementById('headerOrderCount'),
    orderEmpty: document.getElementById('orderEmpty'),
    orderList: document.getElementById('orderList'),
    orderTotal: document.getElementById('orderTotal'),
    orderComment: document.getElementById('orderComment'),
    copyOrderBtn: document.getElementById('copyOrderBtn'),
    clearOrderBtn: document.getElementById('clearOrderBtn'),
    mobileOrderFab: document.getElementById('mobileOrderFab'),
    mobileOrderMeta: document.getElementById('mobileOrderMeta'),
    reviewCard: document.getElementById('reviewCard'),
    reviewTopic: document.getElementById('reviewTopic'),
    reviewText: document.getElementById('reviewText'),
    reviewCounter: document.getElementById('reviewCounter'),
    prevReviewBtn: document.getElementById('prevReviewBtn'),
    nextReviewBtn: document.getElementById('nextReviewBtn'),
    toast: document.getElementById('toast')
  };

  let toastTimer = null;

  const formatPrice = (num) =>
    `${new Intl.NumberFormat('ru-RU').format(num)} ₽`;

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2600);
  }

  async function copyText(text, successMsg) {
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
      showToast(successMsg);
      return true;
    } catch {
      showToast('Не удалось скопировать автоматически');
      return false;
    }
  }

  // Прогресс-бар скролла
  function initScrollProgress() {
    if (!els.scrollProgress) return;
    const update = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      els.scrollProgress.style.transform = `scaleX(${ratio})`;
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  // Scroll-reveal с поддержкой prefers-reduced-motion
  function initReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const obs = new IntersectionObserver(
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
    items.forEach((el) => obs.observe(el));
  }

  // Подсветка активного пункта навигации
  function initActiveNav() {
    const links = Array.from(document.querySelectorAll('.site-nav a[data-nav]'));
    if (!links.length || !('IntersectionObserver' in window)) return;
    const sections = links
      .map((link) => document.getElementById(link.dataset.nav))
      .filter(Boolean);

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            links.forEach((l) =>
              l.classList.toggle('is-active', l.dataset.nav === entry.target.id)
            );
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );
    sections.forEach((sec) => obs.observe(sec));
  }

  // Деликатное свечение за курсором в hero (только десктоп)
  function initHeroGlow() {
    if (!els.hero || !els.heroGlow) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    els.hero.addEventListener('pointermove', (e) => {
      const rect = els.hero.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      els.heroGlow.style.left = `${x}%`;
      els.heroGlow.style.top = `${y}%`;
    });
  }

  // Фильтрация и сортировка каталога
  function getFilteredBouquets() {
    const q = state.search.trim().toLowerCase();
    let list = BOUQUETS.filter((item) => {
      if (state.filter === 'roses' && !item.isRose) return false;
      if (state.filter === 'under3k' && item.price >= 3000) return false;
      if (state.filter === 'mid' && (item.price < 3000 || item.price > 5000)) return false;
      if (state.filter === 'over5k' && item.price <= 5000) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.tag.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    if (state.sort === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (state.sort === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }

  function renderCatalog() {
    const items = getFilteredBouquets();
    const isFiltered = state.filter !== 'all' || state.search.trim() !== '' || state.sort !== 'default';

    if (els.catalogCount) {
      els.catalogCount.textContent = `Показано: ${items.length} из ${BOUQUETS.length}`;
    }
    if (els.resetFiltersBtn) {
      els.resetFiltersBtn.hidden = !isFiltered;
    }
    if (els.clearSearchBtn) {
      els.clearSearchBtn.hidden = state.search.trim() === '';
    }

    if (!items.length) {
      els.bouquetGrid.innerHTML = '';
      els.emptyState.hidden = false;
      return;
    }

    els.emptyState.hidden = true;
    els.bouquetGrid.innerHTML = items
      .map((item) => {
        const qty = state.cart.get(item.id) || 0;
        const numLabel = String(item.id).padStart(2, '0');
        const tagClass = item.accent === 'wine' ? 'bouquet-card__tag bouquet-card__tag--wine' : 'bouquet-card__tag';
        const control =
          qty > 0
            ? `<div class="qty-stepper" aria-label="Количество">
                 <button type="button" data-action="dec" data-id="${item.id}" aria-label="Уменьшить">−</button>
                 <span class="tabular">${qty}</span>
                 <button type="button" data-action="inc" data-id="${item.id}" aria-label="Увеличить">+</button>
               </div>`
            : `<button class="bouquet-add-btn" type="button" data-action="add" data-id="${item.id}">
                 <span>+ В лист</span>
               </button>`;

        return `
          <article class="bouquet-card${qty > 0 ? ' is-selected' : ''}">
            <div>
              <div class="bouquet-card__top">
                <span class="${tagClass}">${item.tag}</span>
                <span class="bouquet-card__index tabular">${numLabel}</span>
              </div>
              <h3 class="bouquet-card__title">${item.name}</h3>
            </div>
            <div class="bouquet-card__footer">
              <span class="bouquet-card__price tabular">${item.priceText}</span>
              ${control}
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderOrder() {
    let totalCount = 0;
    let totalSum = 0;
    const rows = [];

    state.cart.forEach((qty, id) => {
      const item = BOUQUETS.find((b) => b.id === id);
      if (!item || qty <= 0) return;
      totalCount += qty;
      const lineSum = item.price * qty;
      totalSum += lineSum;
      rows.push({ item, qty, lineSum });
    });

    if (els.headerOrderCount) {
      els.headerOrderCount.textContent = String(totalCount);
    }

    if (els.mobileOrderFab) {
      els.mobileOrderFab.hidden = totalCount === 0;
      els.mobileOrderMeta.textContent = `${totalCount} · ${formatPrice(totalSum)}`;
    }

    if (els.orderTotal) {
      els.orderTotal.textContent = formatPrice(totalSum);
    }

    if (els.clearOrderBtn) {
      els.clearOrderBtn.hidden = rows.length === 0;
    }

    if (!rows.length) {
      els.orderEmpty.hidden = false;
      els.orderList.hidden = true;
      els.orderList.innerHTML = '';
      return;
    }

    els.orderEmpty.hidden = true;
    els.orderList.hidden = false;
    els.orderList.innerHTML = rows
      .map(
        ({ item, qty, lineSum }) => `
        <li class="order-item">
          <div class="order-item__top">
            <span class="order-item__name">${item.name}</span>
            <button class="order-item__remove" type="button" data-action="remove" data-id="${item.id}" aria-label="Убрать позицию">×</button>
          </div>
          <div class="order-item__bottom">
            <div class="qty-stepper">
              <button type="button" data-action="dec" data-id="${item.id}" aria-label="Уменьшить">−</button>
              <span class="tabular">${qty}</span>
              <button type="button" data-action="inc" data-id="${item.id}" aria-label="Увеличить">+</button>
            </div>
            <span class="order-item__sum tabular">${formatPrice(lineSum)}</span>
          </div>
        </li>`
      )
      .join('');
  }

  function updateCart(id, action) {
    const current = state.cart.get(id) || 0;
    if (action === 'add' || action === 'inc') {
      state.cart.set(id, current + 1);
      if (action === 'add') {
        const item = BOUQUETS.find((b) => b.id === id);
        if (item) showToast(`Добавлено: ${item.name}`);
      }
    } else if (action === 'dec') {
      if (current <= 1) state.cart.delete(id);
      else state.cart.set(id, current - 1);
    } else if (action === 'remove') {
      state.cart.delete(id);
    }
    renderCatalog();
    renderOrder();
  }

  function buildOrderText() {
    const lines = ['Здравствуйте! Хочу уточнить наличие и оформить заказ в магазине «Ветка»:'];
    let sum = 0;
    state.cart.forEach((qty, id) => {
      const item = BOUQUETS.find((b) => b.id === id);
      if (!item || qty <= 0) return;
      const lineSum = item.price * qty;
      sum += lineSum;
      lines.push(`— ${item.name} × ${qty} (${formatPrice(lineSum)})`);
    });
    lines.push(`Предварительная сумма: ${formatPrice(sum)}`);
    const note = els.orderComment?.value.trim();
    if (note) {
      lines.push(`Пожелание: ${note}`);
    }
    return lines.join('\n');
  }

  function resetFilters() {
    state.filter = 'all';
    state.search = '';
    state.sort = 'default';
    els.searchInput.value = '';
    els.sortSelect.value = 'default';
    els.filterChips.querySelectorAll('.chip').forEach((chip) => {
      const active = chip.dataset.filter === 'all';
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-selected', String(active));
    });
    renderCatalog();
  }

  function openOrderDrawer() {
    els.orderPanel.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeOrderDrawer() {
    els.orderPanel.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  // Переключение отзывов
  function setReview(idx) {
    const nextIdx = (idx + REVIEWS.length) % REVIEWS.length;
    if (nextIdx === state.reviewIdx && els.reviewTopic.textContent) return;
    state.reviewIdx = nextIdx;

    const tabs = document.querySelectorAll('.review-tab');
    tabs.forEach((tab) => {
      const active = Number(tab.dataset.reviewIdx) === state.reviewIdx;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    if (els.reviewCard) {
      els.reviewCard.classList.add('is-switching');
      setTimeout(() => {
        const rev = REVIEWS[state.reviewIdx];
        els.reviewTopic.textContent = rev.topic;
        els.reviewText.textContent = rev.text;
        els.reviewCounter.textContent = `${state.reviewIdx + 1} / ${REVIEWS.length}`;
        els.reviewCard.classList.remove('is-switching');
      }, 150);
    }
  }

  function bindEvents() {
    // Поиск и фильтры
    els.searchInput?.addEventListener('input', (e) => {
      state.search = e.target.value;
      renderCatalog();
    });

    els.clearSearchBtn?.addEventListener('click', () => {
      state.search = '';
      els.searchInput.value = '';
      els.searchInput.focus();
      renderCatalog();
    });

    els.filterChips?.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip[data-filter]');
      if (!chip) return;
      state.filter = chip.dataset.filter;
      els.filterChips.querySelectorAll('.chip').forEach((c) => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-selected', String(active));
      });
      renderCatalog();
    });

    els.sortSelect?.addEventListener('change', (e) => {
      state.sort = e.target.value;
      renderCatalog();
    });

    els.resetFiltersBtn?.addEventListener('click', resetFilters);
    els.emptyResetBtn?.addEventListener('click', resetFilters);

    // Действия в каталоге и листе заказа
    const handleCartClick = (e) => {
      const btn = e.target.closest('button[data-action][data-id]');
      if (!btn) return;
      updateCart(Number(btn.dataset.id), btn.dataset.action);
    };
    els.bouquetGrid?.addEventListener('click', handleCartClick);
    els.orderList?.addEventListener('click', handleCartClick);

    els.copyOrderBtn?.addEventListener('click', () => {
      if (state.cart.size === 0) {
        showToast('Сначала выберите букет из каталога');
        return;
      }
      copyText(buildOrderText(), 'Заказ скопирован для мессенджера');
    });

    els.clearOrderBtn?.addEventListener('click', () => {
      state.cart.clear();
      renderCatalog();
      renderOrder();
      showToast('Лист заказа очищен');
    });

    // Открытие/закрытие мобильного drawer
    els.openOrderBtn?.addEventListener('click', () => {
      if (window.innerWidth <= 1024) {
        openOrderDrawer();
      } else {
        document.getElementById('orderPanel')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
    els.mobileOrderFab?.addEventListener('click', openOrderDrawer);
    els.closeOrderBtn?.addEventListener('click', closeOrderDrawer);
    els.orderBackdrop?.addEventListener('click', closeOrderDrawer);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && els.orderPanel?.classList.contains('is-open')) {
        closeOrderDrawer();
      }
    });

    // Копирование телефона/адреса
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-copy]');
      if (!btn) return;
      copyText(btn.dataset.copy, btn.dataset.label || 'Скопировано');
    });

    // Отзывы
    document.querySelectorAll('.review-tab[data-review-idx]').forEach((tab) => {
      tab.addEventListener('click', () => setReview(Number(tab.dataset.reviewIdx)));
    });
    els.prevReviewBtn?.addEventListener('click', () => setReview(state.reviewIdx - 1));
    els.nextReviewBtn?.addEventListener('click', () => setReview(state.reviewIdx + 1));
  }

  // Инициализация
  renderCatalog();
  renderOrder();
  bindEvents();
  initScrollProgress();
  initReveal();
  initActiveNav();
  initHeroGlow();
})();
