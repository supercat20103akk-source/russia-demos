(() => {
  'use strict';

  const MENU_ITEMS = [
    { id: 'khinkali-classic', name: 'Хинкали классические', price: 100, priceLabel: '100 ₽', category: 'khinkali', categoryLabel: 'Хинкали' },
    { id: 'khinkali-beef', name: 'Хинкали с говядиной', price: 100, priceLabel: '100 ₽', category: 'khinkali', categoryLabel: 'Хинкали' },
    { id: 'khinkali-lamb', name: 'Хинкали с бараниной', price: 110, priceLabel: '110 ₽', category: 'khinkali', categoryLabel: 'Хинкали' },
    { id: 'khinkali-cheese', name: 'Хинкали с сыром', price: 100, priceLabel: '100 ₽', category: 'khinkali', categoryLabel: 'Хинкали' },
    { id: 'khinkali-fried-cheese', name: 'Хинкали жареные с сыром', price: 120, priceLabel: '120 ₽', category: 'khinkali', categoryLabel: 'Хинкали' },
    { id: 'khachapuri-adjar', name: 'Хачапури по-аджарски', price: 650, priceLabel: '650 ₽', category: 'khachapuri', categoryLabel: 'Хачапури' },
    { id: 'khachapuri-megrel', name: 'Хачапури по-мегрельски', price: 650, priceLabel: '650 ₽', category: 'khachapuri', categoryLabel: 'Хачапури' },
    { id: 'chashashuli', name: 'Чашашули с телятиной', price: 750, priceLabel: '750 ₽', category: 'hot', categoryLabel: 'Горячее' },
    { id: 'ojakhuri', name: 'Оджахури со свининой', price: 730, priceLabel: '730 ₽', category: 'hot', categoryLabel: 'Горячее' },
    { id: 'kharcho', name: 'Харчо острый', price: 580, priceLabel: '580 ₽', category: 'hot', categoryLabel: 'Горячее' }
  ];

  const state = {
    filter: 'all',
    search: '',
    cart: new Map()
  };

  const els = {
    progress: document.getElementById('scrollProgress'),
    hero: document.getElementById('hero'),
    menuList: document.getElementById('menuList'),
    menuEmpty: document.getElementById('menuEmpty'),
    menuSearch: document.getElementById('menuSearch'),
    filterButtons: Array.from(document.querySelectorAll('.filter-pill')),
    orderItems: document.getElementById('orderItems'),
    orderCount: document.getElementById('orderCount'),
    orderTotal: document.getElementById('orderTotal'),
    headerCount: document.getElementById('headerCount'),
    clearOrderBtn: document.getElementById('clearOrderBtn'),
    copyOrderBtn: document.getElementById('copyOrderBtn'),
    copyAddressBtn: document.getElementById('copyAddressBtn'),
    toast: document.getElementById('toast'),
    navLinks: Array.from(document.querySelectorAll('.main-nav a[data-nav]'))
  };

  let toastTimer = null;

  function formatRub(value) {
    return `${new Intl.NumberFormat('ru-RU').format(value)} ₽`;
  }

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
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
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(successMsg);
    } catch {
      showToast('Не удалось скопировать текст');
    }
  }

  function getFilteredItems() {
    const query = state.search.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      const matchFilter = state.filter === 'all' || item.category === state.filter;
      const matchQuery = !query || item.name.toLowerCase().includes(query) || item.categoryLabel.toLowerCase().includes(query);
      return matchFilter && matchQuery;
    });
  }

  function updateQty(id, delta) {
    const current = state.cart.get(id) || 0;
    const next = Math.max(0, current + delta);
    if (next === 0) {
      state.cart.delete(id);
    } else {
      state.cart.set(id, next);
    }
    renderMenu();
    renderOrder();
  }

  function renderMenu() {
    if (!els.menuList) return;
    const items = getFilteredItems();
    els.menuList.textContent = '';

    if (items.length === 0) {
      els.menuEmpty.hidden = false;
      return;
    }

    els.menuEmpty.hidden = true;
    const fragment = document.createDocumentFragment();

    items.forEach((item) => {
      const qty = state.cart.get(item.id) || 0;
      const card = document.createElement('article');
      card.className = qty > 0 ? 'menu-item is-selected' : 'menu-item';

      const info = document.createElement('div');
      info.className = 'menu-item__info';

      const cat = document.createElement('span');
      cat.className = 'menu-item__cat';
      cat.textContent = item.categoryLabel;

      const name = document.createElement('h3');
      name.className = 'menu-item__name';
      name.textContent = item.name;

      info.append(cat, name);

      const right = document.createElement('div');
      right.className = 'menu-item__right';

      const price = document.createElement('span');
      price.className = 'menu-item__price tabular';
      price.textContent = item.priceLabel;
      right.appendChild(price);

      if (qty > 0) {
        const control = document.createElement('div');
        control.className = 'qty-control';

        const minus = document.createElement('button');
        minus.type = 'button';
        minus.className = 'qty-btn';
        minus.textContent = '−';
        minus.setAttribute('aria-label', `Убрать ${item.name}`);
        minus.addEventListener('click', () => updateQty(item.id, -1));

        const val = document.createElement('span');
        val.className = 'qty-value tabular';
        val.textContent = String(qty);

        const plus = document.createElement('button');
        plus.type = 'button';
        plus.className = 'qty-btn';
        plus.textContent = '+';
        plus.setAttribute('aria-label', `Добавить ещё ${item.name}`);
        plus.addEventListener('click', () => updateQty(item.id, 1));

        control.append(minus, val, plus);
        right.appendChild(control);
      } else {
        const add = document.createElement('button');
        add.type = 'button';
        add.className = 'add-btn';
        add.textContent = '+';
        add.setAttribute('aria-label', `Добавить ${item.name} в список`);
        add.addEventListener('click', () => {
          updateQty(item.id, 1);
          showToast(`Добавлено: ${item.name}`);
        });
        right.appendChild(add);
      }

      card.append(info, right);
      fragment.appendChild(card);
    });

    els.menuList.appendChild(fragment);
  }

  function renderOrder() {
    let totalQty = 0;
    let totalSum = 0;
    const rows = [];

    MENU_ITEMS.forEach((item) => {
      const qty = state.cart.get(item.id) || 0;
      if (qty > 0) {
        totalQty += qty;
        totalSum += qty * item.price;
        rows.push({ item, qty });
      }
    });

    els.headerCount.textContent = String(totalQty);
    els.orderCount.textContent = `${totalQty} шт.`;
    els.orderTotal.textContent = formatRub(totalSum);
    els.copyOrderBtn.disabled = rows.length === 0;
    els.clearOrderBtn.hidden = rows.length === 0;

    els.orderItems.textContent = '';

    if (rows.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'order-placeholder';
      empty.textContent = 'Список пока пуст. Выберите блюда в меню выше — здесь появится итог и готовый текст для звонка или мессенджера.';
      els.orderItems.appendChild(empty);
      return;
    }

    const fragment = document.createDocumentFragment();
    rows.forEach(({ item, qty }) => {
      const row = document.createElement('div');
      row.className = 'order-row';

      const name = document.createElement('span');
      name.className = 'order-row__name';
      name.textContent = item.name;

      const meta = document.createElement('div');
      meta.className = 'order-row__meta tabular';

      const sum = document.createElement('span');
      sum.textContent = `${qty} × ${item.priceLabel}`;

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'order-row__remove';
      remove.textContent = '×';
      remove.setAttribute('aria-label', `Удалить ${item.name}`);
      remove.addEventListener('click', () => {
        state.cart.delete(item.id);
        renderMenu();
        renderOrder();
      });

      meta.append(sum, remove);
      row.append(name, meta);
      fragment.appendChild(row);
    });

    els.orderItems.appendChild(fragment);
  }

  function initFiltersAndSearch() {
    els.filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter = btn.dataset.filter || 'all';
        els.filterButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        renderMenu();
      });
    });

    if (els.menuSearch) {
      els.menuSearch.addEventListener('input', (event) => {
        state.search = event.target.value;
        renderMenu();
      });
    }
  }

  function initOrderActions() {
    if (els.clearOrderBtn) {
      els.clearOrderBtn.addEventListener('click', () => {
        state.cart.clear();
        renderMenu();
        renderOrder();
        showToast('Список очищен');
      });
    }

    if (els.copyOrderBtn) {
      els.copyOrderBtn.addEventListener('click', () => {
        const lines = ['Заказ (Хинкали Грузинское наследие):'];
        let totalSum = 0;

        MENU_ITEMS.forEach((item) => {
          const qty = state.cart.get(item.id) || 0;
          if (qty > 0) {
            const lineSum = qty * item.price;
            totalSum += lineSum;
            lines.push(`— ${item.name}: ${qty} шт. (${formatRub(lineSum)})`);
          }
        });

        lines.push(`Итого по прайсу 2ГИС: ${formatRub(totalSum)}`);
        copyText(lines.join('\n'), 'Список блюд скопирован');
      });
    }

    if (els.copyAddressBtn) {
      els.copyAddressBtn.addEventListener('click', () => {
        const address = els.copyAddressBtn.dataset.address || '';
        copyText(address, 'Адрес скопирован');
      });
    }
  }

  function initScrollEffects() {
    const onScroll = () => {
      if (!els.progress) return;
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      els.progress.style.transform = `scaleX(${ratio})`;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const reveals = Array.from(document.querySelectorAll('.reveal'));

    if (prefersReduced || !('IntersectionObserver' in window)) {
      reveals.forEach((el) => el.classList.add('is-visible'));
    } else {
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });

      reveals.forEach((el, idx) => {
        el.style.transitionDelay = `${Math.min((idx % 3) * 70, 180)}ms`;
        revealObserver.observe(el);
      });
    }

    if ('IntersectionObserver' in window && els.navLinks.length > 0) {
      const sections = els.navLinks
        .map((link) => document.getElementById(link.dataset.nav))
        .filter(Boolean);

      const navObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            els.navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.dataset.nav === id);
            });
          }
        });
      }, { rootMargin: '-30% 0px -55% 0px', threshold: 0.01 });

      sections.forEach((section) => navObserver.observe(section));
    }
  }

  function initHeroGlow() {
    if (!els.hero || !window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    els.hero.addEventListener('pointermove', (event) => {
      const rect = els.hero.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      els.hero.style.setProperty('--mx', `${x.toFixed(1)}%`);
      els.hero.style.setProperty('--my', `${y.toFixed(1)}%`);
    }, { passive: true });
  }

  renderMenu();
  renderOrder();
  initFiltersAndSearch();
  initOrderActions();
  initScrollEffects();
  initHeroGlow();
})();
