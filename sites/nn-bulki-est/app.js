/* «Булки есть» — интерактив меню, списка заказа, отзывов и копирования */
(function () {
  'use strict';

  const DRINKS = [
    { id: 'espresso', name: 'Эспрессо', price: 150, priceLabel: '150 ₽', cat: 'classic', catLabel: 'Кофе и матча' },
    { id: 'americano', name: 'Американо', price: 200, priceLabel: '200 ₽', cat: 'classic', catLabel: 'Кофе и матча' },
    { id: 'cappuccino', name: 'Капучино', price: 250, priceLabel: '250 ₽', cat: 'classic', catLabel: 'Кофе и матча' },
    { id: 'raf', name: 'Раф', price: 330, priceLabel: '330 ₽', cat: 'signature', catLabel: 'Авторский' },
    { id: 'matcha-latte', name: 'Матча латте', price: 320, priceLabel: '320 ₽', cat: 'classic', catLabel: 'Кофе и матча' },
    { id: 'blackberry-mint', name: 'Ежевика мята', price: 250, priceLabel: '250 ₽', cat: 'fruit', catLabel: 'Ягодный и пряный' },
    { id: 'ginger-passion', name: 'Имбирь маракуйя', price: 250, priceLabel: '250 ₽', cat: 'fruit', catLabel: 'Ягодный и пряный' },
    { id: 'salted-caramel', name: 'Латте соленая карамель', price: 310, priceLabel: '310 ₽', cat: 'signature', catLabel: 'Авторский' },
    { id: 'ice-blackberry', name: 'Айс латте кремовая ежевика', price: 310, priceLabel: '310 ₽', cat: 'fruit', catLabel: 'Ягодный и пряный' },
    { id: 'spicy-peach-raf', name: 'Раф пряный персик', price: 350, priceLabel: '350 ₽', cat: 'signature', catLabel: 'Авторский' }
  ];

  const REVIEWS = [
    {
      topic: 'Выпечка и напитки',
      text: 'Гости хвалят свежие круассаны (с малиной и абрикосом), улитки с маком, сочни, какао, чаи и ароматный кофе.'
    },
    {
      topic: 'Интерьер и сервис',
      text: 'Посетители отмечают чистый, светлый и уютный интерьер, доброжелательных бариста и помощь гостям с детской коляской.'
    },
    {
      topic: 'Ассортимент и цены',
      text: 'Покупатели ценят разнообразие напитков и выпечки у дома, но в отдельных отзывах отмечают высокие цены и пожелание расширить выбор несладкой выпечки.'
    }
  ];

  const state = {
    filter: 'all',
    query: '',
    cart: {}, // { [drinkId]: qty }
    reviewIndex: 0
  };

  // DOM
  const scrollProgress = document.getElementById('scrollProgress');
  const hero = document.getElementById('hero');
  const heroGlow = document.getElementById('heroGlow');
  const drinksGrid = document.getElementById('drinksGrid');
  const menuEmpty = document.getElementById('menuEmpty');
  const menuSearch = document.getElementById('menuSearch');
  const resetFilterBtn = document.getElementById('resetFilterBtn');
  const filterTabs = Array.from(document.querySelectorAll('.filter-tab'));

  const orderList = document.getElementById('orderList');
  const orderTotal = document.getElementById('orderTotal');
  const clearOrderBtn = document.getElementById('clearOrderBtn');
  const copyOrderBtn = document.getElementById('copyOrderBtn');
  const headerOrderCount = document.getElementById('headerOrderCount');

  const reviewTabs = document.getElementById('reviewTabs');
  const reviewPanel = document.getElementById('reviewPanel');
  const reviewTopic = document.getElementById('reviewTopic');
  const reviewText = document.getElementById('reviewText');
  const reviewCounter = document.getElementById('reviewCounter');
  const reviewPrev = document.getElementById('reviewPrev');
  const reviewNext = document.getElementById('reviewNext');

  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toastText');
  let toastTimer = null;

  /* ---------- Toast ---------- */
  function showToast(message) {
    toastText.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2400);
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
        ta.focus();
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(successMsg || 'Скопировано');
    } catch {
      showToast('Не удалось скопировать');
    }
  }

  document.addEventListener('click', (e) => {
    const copyBtn = e.target.closest('[data-copy]');
    if (!copyBtn) return;
    copyText(copyBtn.dataset.copy, copyBtn.dataset.label || 'Скопировано');
  });

  /* ---------- Scroll Progress ---------- */
  function updateProgress() {
    const doc = document.documentElement;
    const scrollTop = window.scrollY || doc.scrollTop;
    const max = doc.scrollHeight - doc.clientHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (scrollTop / max) * 100)) : 0;
    scrollProgress.style.width = `${pct.toFixed(1)}%`;
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  /* ---------- Hero Glow Follow ---------- */
  if (hero && heroGlow && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      heroGlow.style.left = `${e.clientX - rect.left}px`;
      heroGlow.style.top = `${e.clientY - rect.top}px`;
    });
  }

  /* ---------- Scroll Reveal ---------- */
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Menu Render & Filters ---------- */
  function formatRub(num) {
    return `${num.toLocaleString('ru-RU')} ₽`;
  }

  function getFilteredDrinks() {
    const q = state.query.trim().toLowerCase();
    return DRINKS.filter((item) => {
      const matchCat = state.filter === 'all' || item.cat === state.filter;
      const matchQuery = !q || item.name.toLowerCase().includes(q) || item.catLabel.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }

  function renderDrinks() {
    const list = getFilteredDrinks();
    if (!list.length) {
      drinksGrid.innerHTML = '';
      menuEmpty.hidden = false;
      return;
    }
    menuEmpty.hidden = true;

    drinksGrid.innerHTML = list
      .map((drink) => {
        const qty = state.cart[drink.id] || 0;
        const actionHtml =
          qty > 0
            ? `<div class="qty-badge" role="group" aria-label="Количество ${drink.name}">
                 <button type="button" data-action="dec" data-id="${drink.id}" aria-label="Уменьшить">−</button>
                 <span class="tabular">${qty}</span>
                 <button type="button" data-action="inc" data-id="${drink.id}" aria-label="Увеличить">+</button>
               </div>`
            : `<button type="button" class="add-btn" data-action="inc" data-id="${drink.id}" aria-label="Добавить ${drink.name}">
                 <svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M9 3.75V14.25M3.75 9H14.25" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
               </button>`;

        return `
          <article class="drink-card ${qty > 0 ? 'is-in-order' : ''}">
            <div class="drink-card__info">
              <span class="drink-card__cat">${drink.catLabel}</span>
              <h3 class="drink-card__name">${drink.name}</h3>
            </div>
            <div class="drink-card__actions">
              <span class="drink-card__price tabular">${drink.priceLabel}</span>
              ${actionHtml}
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderOrder() {
    const entries = Object.entries(state.cart).filter(([, qty]) => qty > 0);
    const totalCount = entries.reduce((sum, [, qty]) => sum + qty, 0);
    let totalSum = 0;

    headerOrderCount.textContent = String(totalCount);

    if (!entries.length) {
      orderList.innerHTML = `
        <div class="order-empty">
          <svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M7 9.5H21L19.9 22H8.1L7 9.5Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M10 9.5V7.5C10 5.3 11.8 3.5 14 3.5C16.2 3.5 18 5.3 18 7.5V9.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
          <p>Добавьте напитки из меню — здесь соберётся список с суммой.</p>
        </div>`;
      orderTotal.textContent = '0 ₽';
      clearOrderBtn.hidden = true;
      copyOrderBtn.disabled = true;
      return;
    }

    const itemsHtml = entries
      .map(([id, qty]) => {
        const drink = DRINKS.find((d) => d.id === id);
        if (!drink) return '';
        const sum = drink.price * qty;
        totalSum += sum;
        return `
          <li class="order-item">
            <div class="order-item__meta">
              <p class="order-item__name">${drink.name}</p>
              <p class="order-item__sub tabular">${qty} × ${drink.priceLabel}</p>
            </div>
            <div class="order-item__right">
              <span class="order-item__sum tabular">${formatRub(sum)}</span>
              <button type="button" class="order-item__remove" data-action="remove" data-id="${drink.id}" aria-label="Удалить ${drink.name}">
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.5 4.5L11.5 11.5M11.5 4.5L4.5 11.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
              </button>
            </div>
          </li>
        `;
      })
      .join('');

    orderList.innerHTML = `<ul class="order-items">${itemsHtml}</ul>`;
    orderTotal.textContent = formatRub(totalSum);
    clearOrderBtn.hidden = false;
    copyOrderBtn.disabled = false;
  }

  function changeQty(id, delta) {
    const next = (state.cart[id] || 0) + delta;
    if (next <= 0) {
      delete state.cart[id];
    } else {
      state.cart[id] = next;
    }
    renderDrinks();
    renderOrder();
  }

  drinksGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action === 'inc') changeQty(id, 1);
    if (action === 'dec') changeQty(id, -1);
  });

  orderList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="remove"]');
    if (!btn) return;
    delete state.cart[btn.dataset.id];
    renderDrinks();
    renderOrder();
  });

  clearOrderBtn.addEventListener('click', () => {
    state.cart = {};
    renderDrinks();
    renderOrder();
    showToast('Список очищен');
  });

  copyOrderBtn.addEventListener('click', () => {
    const entries = Object.entries(state.cart).filter(([, qty]) => qty > 0);
    if (!entries.length) return;
    let totalSum = 0;
    const lines = entries.map(([id, qty]) => {
      const drink = DRINKS.find((d) => d.id === id);
      const sum = drink.price * qty;
      totalSum += sum;
      return `• ${drink.name} — ${qty} шт. (${formatRub(sum)})`;
    });
    const text = `Здравствуйте! Хочу уточнить заказ в «Булки есть»:\n${lines.join('\n')}\nИтого за напитки: ${formatRub(totalSum)}`;
    copyText(text, 'Заказ скопирован для Telegram или звонка');
  });

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      state.filter = tab.dataset.filter;
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderDrinks();
    });
  });

  menuSearch.addEventListener('input', (e) => {
    state.query = e.target.value;
    renderDrinks();
  });

  resetFilterBtn.addEventListener('click', () => {
    state.filter = 'all';
    state.query = '';
    menuSearch.value = '';
    filterTabs.forEach((t) => {
      const active = t.dataset.filter === 'all';
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    renderDrinks();
  });

  /* ---------- Reviews ---------- */
  function renderReviewTabs() {
    reviewTabs.innerHTML = REVIEWS.map(
      (r, idx) =>
        `<button type="button" class="review-tab ${idx === state.reviewIndex ? 'is-active' : ''}" role="tab" aria-selected="${idx === state.reviewIndex}" data-review-index="${idx}">${r.topic}</button>`
    ).join('');
  }

  function showReview(index, animate = true) {
    state.reviewIndex = (index + REVIEWS.length) % REVIEWS.length;
    const item = REVIEWS[state.reviewIndex];

    const applyContent = () => {
      reviewTopic.textContent = item.topic;
      reviewText.textContent = item.text;
      reviewCounter.textContent = `${state.reviewIndex + 1} / ${REVIEWS.length}`;
      renderReviewTabs();
    };

    if (!animate) {
      applyContent();
      return;
    }

    reviewPanel.classList.add('is-switching');
    setTimeout(() => {
      applyContent();
      reviewPanel.classList.remove('is-switching');
    }, 180);
  }

  reviewTabs.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-review-index]');
    if (!tab) return;
    const idx = Number(tab.dataset.reviewIndex);
    if (idx !== state.reviewIndex) showReview(idx, true);
  });

  reviewPrev.addEventListener('click', () => showReview(state.reviewIndex - 1, true));
  reviewNext.addEventListener('click', () => showReview(state.reviewIndex + 1, true));

  /* ---------- Init ---------- */
  renderDrinks();
  renderOrder();
  showReview(0, false);
})();
