(() => {
  'use strict';

  const MENU_ITEMS = [
    { id: 'sandwiches', name: 'Сэндвичи', price: 170, category: 'food', categoryLabel: 'Завтраки и вафли' },
    { id: 'oatmeal', name: 'Каша овсяная с ягодами на молоке', price: 100, category: 'food', categoryLabel: 'Завтраки и вафли' },
    { id: 'syrniki', name: 'Сырники', price: 120, category: 'food', categoryLabel: 'Завтраки и вафли' },
    { id: 'omelette', name: 'Омлет', price: 160, category: 'food', categoryLabel: 'Завтраки и вафли' },
    { id: 'waffle-caesar', name: 'Вафля - сэндвич Цезарь', price: 255, category: 'food', categoryLabel: 'Завтраки и вафли' },
    { id: 'waffle-phila', name: 'Вафля-сэндвич Филадельфия', price: 299, category: 'food', categoryLabel: 'Завтраки и вафли' },
    { id: 'waffle-pizza', name: 'Вафля-пицца', price: 259, category: 'food', categoryLabel: 'Завтраки и вафли' },
    { id: 'latte', name: 'Латте', price: 120, category: 'drinks', categoryLabel: 'Напитки' },
    { id: 'flat-white', name: 'Флэт-Уайт', price: 150, category: 'drinks', categoryLabel: 'Напитки' },
    { id: 'vanilla-raf', name: 'Ванильный Раф', price: 160, category: 'drinks', categoryLabel: 'Напитки' },
    { id: 'espresso-tonic', name: 'Эспрессо - тоник', price: 180, category: 'drinks', categoryLabel: 'Напитки' },
    { id: 'cocoa-warm', name: 'Какао Warm Brown', price: 130, category: 'drinks', categoryLabel: 'Напитки' }
  ];

  const REVIEWS = [
    {
      topic: 'Кофе, вафли и интерьер',
      text: 'Гости отмечают вкусный кофе, бельгийские и гонконгские вафли, сэндвичи и тихую уютную атмосферу с настольными играми недалеко от Кремля.'
    },
    {
      topic: 'Обслуживание и скидка за свой стакан',
      text: 'Посетители хвалят приветливых бариста, которые помогают определиться с выбором, а также скидку 10% при покупке напитка в свой стаканчик.'
    }
  ];

  const state = {
    filter: 'all',
    search: '',
    cart: new Map(),
    reviewIndex: 0
  };

  // Elements
  const scrollProgress = document.getElementById('scrollProgress');
  const hero = document.getElementById('hero');
  const menuGrid = document.getElementById('menuGrid');
  const menuEmpty = document.getElementById('menuEmpty');
  const menuSearch = document.getElementById('menuSearch');
  const clearSearch = document.getElementById('clearSearch');
  const resetFiltersBtn = document.getElementById('resetFiltersBtn');
  const filterTabs = Array.from(document.querySelectorAll('.filter-tab'));

  const headerBagCount = document.getElementById('headerBagCount');
  const orderItemsDesktop = document.getElementById('orderItemsDesktop');
  const orderTotalDesktop = document.getElementById('orderTotalDesktop');
  const copyOrderBtn = document.getElementById('copyOrderBtn');
  const clearOrderBtn = document.getElementById('clearOrderBtn');

  const mobileOrderBar = document.getElementById('mobileOrderBar');
  const mobileBarCount = document.getElementById('mobileBarCount');
  const mobileBarTotal = document.getElementById('mobileBarTotal');

  const orderDrawer = document.getElementById('orderDrawer');
  const openOrderDrawer = document.getElementById('openOrderDrawer');
  const closeOrderDrawer = document.getElementById('closeOrderDrawer');
  const orderItemsMobile = document.getElementById('orderItemsMobile');
  const orderTotalMobile = document.getElementById('orderTotalMobile');
  const copyOrderBtnMobile = document.getElementById('copyOrderBtnMobile');
  const clearOrderBtnMobile = document.getElementById('clearOrderBtnMobile');

  const burgerBtn = document.getElementById('burgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  const reviewCard = document.getElementById('reviewCard');
  const reviewTopic = document.getElementById('reviewTopic');
  const reviewText = document.getElementById('reviewText');
  const reviewCounter = document.getElementById('reviewCounter');
  const reviewTabs = Array.from(document.querySelectorAll('.review-tab'));
  const prevReviewBtn = document.getElementById('prevReviewBtn');
  const nextReviewBtn = document.getElementById('nextReviewBtn');

  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toastText');
  let toastTimer = null;

  function formatPrice(value) {
    return `${value.toLocaleString('ru-RU')} ₽`;
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  function showToast(message) {
    toastText.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  }

  async function copyText(text, message) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(message || 'Скопировано');
    } catch {
      showToast('Не удалось скопировать');
    }
  }

  function getFilteredItems() {
    const query = state.search.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      const matchCat = state.filter === 'all' || item.category === state.filter;
      const matchSearch = !query || item.name.toLowerCase().includes(query) || item.categoryLabel.toLowerCase().includes(query);
      return matchCat && matchSearch;
    });
  }

  function getCartSummary() {
    let count = 0;
    let total = 0;
    const entries = [];
    for (const [id, qty] of state.cart.entries()) {
      const item = MENU_ITEMS.find((m) => m.id === id);
      if (!item || qty <= 0) continue;
      count += qty;
      total += item.price * qty;
      entries.push({ item, qty });
    }
    return { count, total, entries };
  }

  function renderMenu() {
    const items = getFilteredItems();
    clearSearch.hidden = state.search.length === 0;

    if (items.length === 0) {
      menuGrid.innerHTML = '';
      menuEmpty.hidden = false;
      return;
    }

    menuEmpty.hidden = true;
    menuGrid.innerHTML = items.map((item, idx) => {
      const qty = state.cart.get(item.id) || 0;
      const controlHtml = qty > 0
        ? `
          <div class="qty-control" aria-label="Количество: ${escapeHtml(item.name)}">
            <button type="button" class="qty-btn" data-action="dec" data-id="${item.id}" aria-label="Уменьшить количество">−</button>
            <span class="qty-val tabular">${qty}</span>
            <button type="button" class="qty-btn" data-action="inc" data-id="${item.id}" aria-label="Увеличить количество">+</button>
          </div>
        `
        : `<button type="button" class="add-btn" data-action="add" data-id="${item.id}">+ В список</button>`;

      return `
        <article class="menu-card ${qty > 0 ? 'in-cart' : ''}" style="animation-delay:${Math.min(idx * 28, 220)}ms">
          <div>
            <span class="menu-card__cat">${escapeHtml(item.categoryLabel)}</span>
            <h3 class="menu-card__name">${escapeHtml(item.name)}</h3>
          </div>
          <div class="menu-card__bottom">
            <span class="menu-card__price tabular">${formatPrice(item.price)}</span>
            ${controlHtml}
          </div>
        </article>
      `;
    }).join('');
  }

  function renderOrderListHtml(entries) {
    if (entries.length === 0) {
      return '<p class="order-empty">Добавьте позиции из меню, чтобы собрать заказ и скопировать его для звонка или сообщения.</p>';
    }

    return entries.map(({ item, qty }) => `
      <div class="order-item">
        <div>
          <div class="order-item__name">${escapeHtml(item.name)}</div>
          <div class="order-item__price tabular">${qty} × ${formatPrice(item.price)} = ${formatPrice(item.price * qty)}</div>
        </div>
        <div class="order-item__controls">
          <button type="button" class="order-mini-btn" data-action="dec" data-id="${item.id}" aria-label="Уменьшить ${escapeHtml(item.name)}">−</button>
          <span class="qty-val tabular">${qty}</span>
          <button type="button" class="order-mini-btn" data-action="inc" data-id="${item.id}" aria-label="Увеличить ${escapeHtml(item.name)}">+</button>
        </div>
      </div>
    `).join('');
  }

  function renderCart() {
    const { count, total, entries } = getCartSummary();
    const listHtml = renderOrderListHtml(entries);
    const totalStr = formatPrice(total);

    headerBagCount.textContent = count;
    orderItemsDesktop.innerHTML = listHtml;
    orderItemsMobile.innerHTML = listHtml;
    orderTotalDesktop.textContent = totalStr;
    orderTotalMobile.textContent = totalStr;

    const hasItems = count > 0;
    copyOrderBtn.disabled = !hasItems;
    copyOrderBtnMobile.disabled = !hasItems;
    clearOrderBtn.hidden = !hasItems;
    clearOrderBtnMobile.hidden = !hasItems;

    mobileOrderBar.hidden = !hasItems;
    mobileBarCount.textContent = count;
    mobileBarTotal.textContent = totalStr;
  }

  function updateCart(id, delta) {
    const current = state.cart.get(id) || 0;
    const next = current + delta;
    if (next <= 0) {
      state.cart.delete(id);
    } else {
      state.cart.set(id, next);
    }
    renderMenu();
    renderCart();
  }

  function handleCartAction(event) {
    const btn = event.target.closest('[data-action][data-id]');
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action === 'add' || action === 'inc') {
      updateCart(id, 1);
      if (action === 'add') {
        const item = MENU_ITEMS.find((m) => m.id === id);
        if (item) showToast(`Добавлено: ${item.name}`);
      }
    } else if (action === 'dec') {
      updateCart(id, -1);
    }
  }

  function buildOrderText() {
    const { total, entries } = getCartSummary();
    if (entries.length === 0) return '';
    const lines = ['Заказ в кофейне Fratelli (ул. Минина, 22/4):'];
    entries.forEach(({ item, qty }) => {
      lines.push(`• ${item.name} × ${qty} — ${formatPrice(item.price * qty)}`);
    });
    lines.push(`Итого: ${formatPrice(total)}`);
    return lines.join('\n');
  }

  function clearCart() {
    state.cart.clear();
    renderMenu();
    renderCart();
    showToast('Список заказа очищен');
  }

  // Drawer helpers
  function setDrawerOpen(isOpen) {
    orderDrawer.hidden = !isOpen;
    openOrderDrawer.setAttribute('aria-expanded', String(isOpen));
    mobileOrderBar.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  // Filter tabs
  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      state.filter = tab.dataset.filter;
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderMenu();
    });
  });

  menuSearch.addEventListener('input', (e) => {
    state.search = e.target.value;
    renderMenu();
  });

  clearSearch.addEventListener('click', () => {
    state.search = '';
    menuSearch.value = '';
    menuSearch.focus();
    renderMenu();
  });

  resetFiltersBtn.addEventListener('click', () => {
    state.filter = 'all';
    state.search = '';
    menuSearch.value = '';
    filterTabs.forEach((t) => {
      const active = t.dataset.filter === 'all';
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    renderMenu();
  });

  // Hero quick-jump items
  document.querySelectorAll('[data-jump-search]').forEach((link) => {
    link.addEventListener('click', () => {
      const term = link.dataset.jumpSearch;
      state.filter = 'all';
      state.search = term;
      menuSearch.value = term;
      filterTabs.forEach((t) => {
        const active = t.dataset.filter === 'all';
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderMenu();
    });
  });

  // Cart events
  menuGrid.addEventListener('click', handleCartAction);
  orderItemsDesktop.addEventListener('click', handleCartAction);
  orderItemsMobile.addEventListener('click', handleCartAction);

  copyOrderBtn.addEventListener('click', () => copyText(buildOrderText(), 'Заказ скопирован'));
  copyOrderBtnMobile.addEventListener('click', () => copyText(buildOrderText(), 'Заказ скопирован'));
  clearOrderBtn.addEventListener('click', clearCart);
  clearOrderBtnMobile.addEventListener('click', clearCart);

  openOrderDrawer.addEventListener('click', () => setDrawerOpen(true));
  mobileOrderBar.addEventListener('click', () => setDrawerOpen(true));
  closeOrderDrawer.addEventListener('click', () => setDrawerOpen(false));
  orderDrawer.addEventListener('click', (e) => {
    if (e.target === orderDrawer) setDrawerOpen(false);
  });

  // Copy buttons (phone, address)
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-copy]');
    if (!btn) return;
    copyText(btn.dataset.copy, btn.dataset.copyMsg || 'Скопировано');
  });

  // Mobile menu
  burgerBtn.addEventListener('click', () => {
    const isOpen = burgerBtn.getAttribute('aria-expanded') === 'true';
    burgerBtn.setAttribute('aria-expanded', String(!isOpen));
    mobileMenu.hidden = isOpen;
  });

  mobileMenu.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      burgerBtn.setAttribute('aria-expanded', 'false');
      mobileMenu.hidden = true;
    });
  });

  // Escape key closes drawer / mobile menu
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!orderDrawer.hidden) setDrawerOpen(false);
      if (!mobileMenu.hidden) {
        burgerBtn.setAttribute('aria-expanded', 'false');
        mobileMenu.hidden = true;
      }
    }
  });

  // Reviews switcher
  function setReview(index) {
    const nextIdx = (index + REVIEWS.length) % REVIEWS.length;
    if (nextIdx === state.reviewIndex) return;
    state.reviewIndex = nextIdx;

    reviewTabs.forEach((tab, i) => {
      const active = i === nextIdx;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    reviewCard.classList.add('is-switching');
    setTimeout(() => {
      reviewTopic.textContent = REVIEWS[nextIdx].topic;
      reviewText.textContent = REVIEWS[nextIdx].text;
      reviewCounter.textContent = `0${nextIdx + 1} / 0${REVIEWS.length}`;
      reviewCard.classList.remove('is-switching');
    }, 170);
  }

  reviewTabs.forEach((tab) => {
    tab.addEventListener('click', () => setReview(Number(tab.dataset.reviewIndex)));
  });

  prevReviewBtn.addEventListener('click', () => setReview(state.reviewIndex - 1));
  nextReviewBtn.addEventListener('click', () => setReview(state.reviewIndex + 1));

  // Scroll progress bar
  function updateScrollProgress() {
    const doc = document.documentElement;
    const maxScroll = doc.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
    scrollProgress.style.width = `${pct}%`;
  }

  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  // Subtle hero cursor sheen (desktop only, reduced-motion safe)
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (hero && !prefersReduced && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      hero.style.setProperty('--mx', `${x.toFixed(1)}%`);
      hero.style.setProperty('--my', `${y.toFixed(1)}%`);
    }, { passive: true });
  }

  // IntersectionObserver scroll-reveal
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if (!prefersReduced && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Initial render
  renderMenu();
  renderCart();
})();
