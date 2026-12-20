(() => {
  'use strict';

  const SHOP_ADDRESS =
    'Чистопольская улица, 61а, вход с торца; вход с ул. Фатыха Амирхана, ЖК Миллениум Сити, 66-й квартал, Ново-Савиновский район, Казань, 420124';
  const SHOP_PHONE = '+7 993 420-08-88';

  const CATALOG = [
    {
      id: 'rose-cloud',
      name: 'Букет с пионовидной кустовой розой «Розовое облако»',
      price: '450 – 7 200 ₽',
      category: 'roses',
      tag: 'Розы'
    },
    {
      id: 'juliet',
      name: 'Кустовые розы Джульетта 60см',
      price: '450 – 7 000 ₽',
      category: 'roses',
      tag: 'Розы'
    },
    {
      id: 'spray-roses',
      name: 'Кустовые розы',
      price: '450 ₽',
      category: 'roses',
      tag: 'Розы'
    },
    {
      id: 'dianthus',
      name: 'Букет с диантусами',
      price: '1 600 ₽',
      category: 'bouquets',
      tag: 'Букет'
    },
    {
      id: 'dutch-roses',
      name: 'Розы Голландские белые ,красные ,розовые ,персиковые',
      price: '200 – 300 ₽',
      category: 'bouquets',
      tag: 'Розы поштучно'
    },
    {
      id: 'charm',
      name: 'Букет «Шарм»',
      price: '3 800 ₽',
      category: 'bouquets',
      tag: 'Букет'
    },
    {
      id: 'peonies',
      name: 'Букет с пионами',
      price: '5 000 ₽',
      category: 'bouquets',
      tag: 'Букет'
    },
    {
      id: 'tenderness',
      name: 'Букет «Нежность»',
      price: '4 990 ₽',
      category: 'bouquets',
      tag: 'Букет'
    }
  ];

  // State
  let activeFilter = 'all';
  let activeReview = 0;
  const selectedIds = new Set();
  let toastTimer = null;

  // Elements
  const scrollProgress = document.getElementById('scrollProgress');
  const siteHeader = document.querySelector('.site-header');
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const hero = document.getElementById('hero');
  const heroGlow = document.getElementById('heroGlow');
  const catalogGrid = document.getElementById('catalogGrid');
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const headerCount = document.getElementById('headerCount');
  const selectionCountLabel = document.getElementById('selectionCountLabel');
  const selectionBody = document.getElementById('selectionBody');
  const selectionActions = document.getElementById('selectionActions');
  const copySelectionBtn = document.getElementById('copySelectionBtn');
  const clearSelectionBtn = document.getElementById('clearSelectionBtn');
  const copyAddressBtn = document.getElementById('copyAddressBtn');
  const copyPhoneBtn = document.getElementById('copyPhoneBtn');
  const reviewTabs = Array.from(document.querySelectorAll('.review-tab'));
  const reviewCards = Array.from(document.querySelectorAll('[data-review-card]'));
  const prevReviewBtn = document.getElementById('prevReviewBtn');
  const nextReviewBtn = document.getElementById('nextReviewBtn');
  const reviewCounter = document.getElementById('reviewCounter');
  const navLinks = Array.from(document.querySelectorAll('.nav__link'));
  const toastEl = document.getElementById('toast');

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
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
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(successMessage);
    } catch {
      showToast('Не удалось скопировать — выделите текст вручную');
    }
  }

  // Scroll progress + sticky header state
  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    if (scrollProgress) {
      scrollProgress.style.width = `${pct}%`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollTop > 12);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Subtle hero cursor glow (desktop only)
  if (hero && heroGlow && !prefersReduced && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      heroGlow.style.left = `${e.clientX - rect.left}px`;
      heroGlow.style.top = `${e.clientY - rect.top}px`;
      hero.classList.add('has-pointer');
    });
    hero.addEventListener('pointerleave', () => {
      hero.classList.remove('has-pointer');
    });
  }

  // Mobile menu toggle
  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isOpen));
      mobileMenu.hidden = isOpen;
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        mobileMenu.hidden = true;
      });
    });
  }

  // Scroll reveal with fallback
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
    window.setTimeout(() => {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    }, 1200);
  }

  // Active navigation link highlight
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  // Catalog rendering
  function renderCatalog() {
    if (!catalogGrid) return;
    const items = CATALOG.filter((item) => {
      if (activeFilter === 'all') return true;
      if (activeFilter === 'roses') return item.category === 'roses';
      return item.category === 'bouquets';
    });

    catalogGrid.innerHTML = '';
    items.forEach((item, idx) => {
      const selected = selectedIds.has(item.id);
      const card = document.createElement('article');
      card.className = `catalog-card is-entering${selected ? ' is-selected' : ''}`;
      card.style.animationDelay = `${idx * 35}ms`;

      const num = String(CATALOG.indexOf(item) + 1).padStart(2, '0');
      card.innerHTML = `
        <div>
          <div class="catalog-card__top">
            <span class="catalog-card__index tabular">${num}</span>
            <span class="catalog-card__tag">${item.tag}</span>
          </div>
          <h3 class="catalog-card__name">${item.name}</h3>
        </div>
        <div class="catalog-card__bottom">
          <span class="catalog-card__price tabular">${item.price}</span>
          <button class="catalog-card__btn" type="button" data-toggle-id="${item.id}" aria-pressed="${selected}">
            ${
              selected
                ? `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3.5 8.5l3 3 6-6.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>В списке</span>`
                : `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 3.5v9M3.5 8h9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><span>В список</span>`
            }
          </button>
        </div>
      `;
      catalogGrid.appendChild(card);
    });

    catalogGrid.querySelectorAll('[data-toggle-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-toggle-id');
        if (selectedIds.has(id)) {
          selectedIds.delete(id);
          showToast('Позиция убрана из списка');
        } else {
          selectedIds.add(id);
          showToast('Добавлено в список для уточнения');
        }
        renderCatalog();
        renderSelection();
      });
    });
  }

  function pluralPositions(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return `${n} позиция`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} позиции`;
    return `${n} позиций`;
  }

  function renderSelection() {
    const count = selectedIds.size;
    if (headerCount) headerCount.textContent = String(count);
    if (selectionCountLabel) {
      selectionCountLabel.textContent = count === 0 ? 'Пока пусто' : pluralPositions(count);
    }
    if (!selectionBody || !selectionActions) return;

    if (count === 0) {
      selectionBody.innerHTML =
        '<p class="selection-panel__empty">Добавьте понравившиеся позиции из каталога — здесь сформируется готовый список, который можно скопировать и отправить флористу в Telegram, WhatsApp или назвать по телефону.</p>';
      selectionActions.hidden = true;
      return;
    }

    const list = document.createElement('ul');
    list.className = 'selection-list';

    CATALOG.filter((item) => selectedIds.has(item.id)).forEach((item) => {
      const li = document.createElement('li');
      li.className = 'selection-item';
      li.innerHTML = `
        <div class="selection-item__info">
          <span class="selection-item__name">${item.name}</span>
          <span class="selection-item__price tabular">${item.price}</span>
        </div>
        <button class="selection-item__remove" type="button" data-remove-id="${item.id}" aria-label="Убрать ${item.name}">
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
        </button>
      `;
      list.appendChild(li);
    });

    selectionBody.innerHTML = '';
    selectionBody.appendChild(list);
    selectionActions.hidden = false;

    selectionBody.querySelectorAll('[data-remove-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedIds.delete(btn.getAttribute('data-remove-id'));
        renderCatalog();
        renderSelection();
      });
    });
  }

  // Filter buttons
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.getAttribute('data-filter') || 'all';
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderCatalog();
    });
  });

  // Selection actions
  if (copySelectionBtn) {
    copySelectionBtn.addEventListener('click', () => {
      const items = CATALOG.filter((item) => selectedIds.has(item.id));
      if (!items.length) return;
      const lines = [
        'Здравствуйте! Подскажите, пожалуйста, наличие и стоимость:',
        ...items.map((item, i) => `${i + 1}. ${item.name} (${item.price})`)
      ];
      copyText(lines.join('\n'), 'Список скопирован для отправки флористу');
    });
  }

  if (clearSelectionBtn) {
    clearSelectionBtn.addEventListener('click', () => {
      selectedIds.clear();
      renderCatalog();
      renderSelection();
      showToast('Список очищен');
    });
  }

  // Copy address / phone
  if (copyAddressBtn) {
    copyAddressBtn.addEventListener('click', () => {
      copyText(SHOP_ADDRESS, 'Адрес скопирован');
    });
  }

  if (copyPhoneBtn) {
    copyPhoneBtn.addEventListener('click', () => {
      copyText(SHOP_PHONE, 'Телефон скопирован');
    });
  }

  // Review switcher
  function setReview(index) {
    const total = reviewCards.length;
    if (!total) return;
    activeReview = ((index % total) + total) % total;

    reviewTabs.forEach((tab, i) => {
      const active = i === activeReview;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    reviewCards.forEach((card, i) => {
      card.classList.toggle('is-active', i === activeReview);
    });

    if (reviewCounter) {
      reviewCounter.textContent = `${String(activeReview + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    }
  }

  reviewTabs.forEach((tab, i) => {
    tab.addEventListener('click', () => setReview(i));
  });

  if (prevReviewBtn) {
    prevReviewBtn.addEventListener('click', () => setReview(activeReview - 1));
  }
  if (nextReviewBtn) {
    nextReviewBtn.addEventListener('click', () => setReview(activeReview + 1));
  }

  // Initial render
  renderCatalog();
  renderSelection();
  setReview(0);
})();
