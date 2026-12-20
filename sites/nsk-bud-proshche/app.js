(() => {
  'use strict';

  const SERVICES = [
    { id: 's1', name: 'Стрижка мужская', priceLabel: 'от 1 000 ₽', priceMin: 1000, isFrom: true, cats: ['hair'], tag: 'Стрижки' },
    { id: 's2', name: 'Детская стрижка', priceLabel: 'от 800 ₽', priceMin: 800, isFrom: true, cats: ['hair'], tag: 'Стрижки' },
    { id: 's3', name: 'Стрижка машинкой', priceLabel: 'от 800 ₽', priceMin: 800, isFrom: true, cats: ['hair'], tag: 'Стрижки' },
    { id: 's4', name: 'Стрижка + борода', priceLabel: 'от 1 500 ₽', priceMin: 1500, isFrom: true, cats: ['hair', 'beard'], tag: 'Комплекс' },
    { id: 's5', name: 'Тонирование волос на голове', priceLabel: 'от 1 000 ₽', priceMin: 1000, isFrom: true, cats: ['care'], tag: 'Тонирование' },
    { id: 's6', name: 'Оформление бороды', priceLabel: 'от 500 ₽', priceMin: 500, isFrom: true, cats: ['beard'], tag: 'Борода' },
    { id: 's7', name: 'Тонирование бороды', priceLabel: 'от 700 ₽', priceMin: 700, isFrom: true, cats: ['beard', 'care'], tag: 'Тонирование' },
    { id: 's8', name: 'Удаление волос 1 зона', priceLabel: '200 ₽', priceMin: 200, isFrom: false, cats: ['care'], tag: 'Уход' },
    { id: 's9', name: 'Биозавивка', priceLabel: 'от 4 800 ₽', priceMin: 4800, isFrom: true, cats: ['care'], tag: 'Стиль' }
  ];

  const REVIEWS = [
    {
      topic: 'Подбор стрижки и сервис',
      text: 'Посетитель отмечает, что в барбершопе помогли подобрать подходящую стрижку, стригут аккуратно, а персонал всегда дружелюбный, тактичный и готов подстроиться под клиента.'
    },
    {
      topic: 'Дизайн и внимание к пожеланиям',
      text: 'Клиент хвалит отличный дизайн места, вежливость мастера и то, что все пожелания по стрижке были учтены и выполнены очень быстро.'
    },
    {
      topic: 'Атмосфера и комфорт ожидания',
      text: 'В салоне стерильно и красиво, пока ждёшь очередь можно поиграть в приставку, а после аккуратной стрижки гостей угощают кофе или соком.'
    }
  ];

  const formatPrice = (num) => new Intl.NumberFormat('ru-RU').format(num) + ' ₽';

  const escapeHtml = (str) =>
    String(str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));

  // Toast helper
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

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch {}
      ta.remove();
    }
    showToast(label || 'Скопировано');
  }

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      copyText(btn.getAttribute('data-copy') || '', btn.getAttribute('data-label') || 'Скопировано');
    });
  });

  // Scroll progress bar
  const scrollProgress = document.getElementById('scrollProgress');
  function updateProgress() {
    if (!scrollProgress) return;
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    scrollProgress.style.width = pct.toFixed(2) + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // Subtle hero mouse sheen (desktop, motion allowed)
  const hero = document.getElementById('hero');
  const heroGlow = document.getElementById('heroGlow');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (hero && heroGlow && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 38;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 28;
      heroGlow.style.setProperty('--mx', x.toFixed(1) + 'px');
      heroGlow.style.setProperty('--my', y.toFixed(1) + 'px');
    });
  }

  // Reveal on scroll
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  // Mobile drawer
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (menuToggle && mobileDrawer) {
    const setMenu = (open) => {
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      mobileDrawer.hidden = !open;
    };
    menuToggle.addEventListener('click', () => {
      setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });
  }

  // Services filter, search & booking sheet
  let activeFilter = 'all';
  let searchQuery = '';
  const selectedIds = new Set();

  const servicesListEl = document.getElementById('servicesList');
  const servicesEmptyEl = document.getElementById('servicesEmpty');
  const searchInput = document.getElementById('serviceSearch');
  const resetFilterBtn = document.getElementById('resetFilterBtn');
  const sheetItemsEl = document.getElementById('sheetItems');
  const sheetTotalEl = document.getElementById('sheetTotal');
  const clearSheetBtn = document.getElementById('clearSheetBtn');
  const copySheetBtn = document.getElementById('copySheetBtn');

  function renderServices() {
    if (!servicesListEl) return;
    const q = searchQuery.trim().toLowerCase();
    const filtered = SERVICES.filter((item) => {
      const catMatch = activeFilter === 'all' || item.cats.includes(activeFilter);
      const qMatch = !q || item.name.toLowerCase().includes(q) || item.tag.toLowerCase().includes(q);
      return catMatch && qMatch;
    });

    if (filtered.length === 0) {
      servicesListEl.innerHTML = '';
      if (servicesEmptyEl) servicesEmptyEl.hidden = false;
      return;
    }

    if (servicesEmptyEl) servicesEmptyEl.hidden = true;
    servicesListEl.innerHTML = filtered.map((item) => {
      const added = selectedIds.has(item.id);
      const icon = added
        ? '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 8.5l3 3 6-6.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
        : '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 3.25v9.5M3.25 8h9.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';

      return `
        <article class="service-row${added ? ' is-selected' : ''}" role="listitem">
          <div class="service-row__info">
            <span class="service-row__name">${escapeHtml(item.name)}</span>
            <span class="service-row__tag">${escapeHtml(item.tag)}</span>
          </div>
          <div class="service-row__right">
            <span class="service-row__price tabular">${escapeHtml(item.priceLabel)}</span>
            <button class="add-btn${added ? ' is-added' : ''}" type="button" data-toggle-service="${item.id}" aria-pressed="${added}" aria-label="${added ? 'Убрать из листа записи: ' : 'Добавить в лист записи: '}${escapeHtml(item.name)}">
              ${icon}
            </button>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderSheet() {
    if (!sheetItemsEl || !sheetTotalEl) return;
    const chosen = SERVICES.filter((s) => selectedIds.has(s.id));

    if (chosen.length === 0) {
      sheetItemsEl.innerHTML = '<p class="booking-sheet__empty">Нажмите «+» напротив нужной услуги, чтобы собрать ориентировочный список перед записью.</p>';
      sheetTotalEl.textContent = '0 ₽';
      if (clearSheetBtn) clearSheetBtn.hidden = true;
      if (copySheetBtn) copySheetBtn.disabled = true;
      return;
    }

    const total = chosen.reduce((sum, s) => sum + s.priceMin, 0);
    const hasFrom = chosen.some((s) => s.isFrom);
    sheetTotalEl.textContent = (hasFrom ? 'от ' : '') + formatPrice(total);
    if (clearSheetBtn) clearSheetBtn.hidden = false;
    if (copySheetBtn) copySheetBtn.disabled = false;

    sheetItemsEl.innerHTML = chosen.map((s) => `
      <div class="sheet-item">
        <span class="sheet-item__name">${escapeHtml(s.name)}</span>
        <div class="sheet-item__right">
          <span class="sheet-item__price tabular">${escapeHtml(s.priceLabel)}</span>
          <button class="sheet-remove" type="button" data-remove-service="${s.id}" aria-label="Убрать ${escapeHtml(s.name)}">
            <svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
          </button>
        </div>
      </div>
    `).join('');
  }

  function toggleService(id) {
    if (selectedIds.has(id)) {
      selectedIds.delete(id);
    } else {
      selectedIds.add(id);
    }
    renderServices();
    renderSheet();
  }

  servicesListEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-toggle-service]');
    if (btn) toggleService(btn.getAttribute('data-toggle-service'));
  });

  sheetItemsEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove-service]');
    if (btn) toggleService(btn.getAttribute('data-remove-service'));
  });

  clearSheetBtn?.addEventListener('click', () => {
    selectedIds.clear();
    renderServices();
    renderSheet();
    showToast('Лист записи очищен');
  });

  copySheetBtn?.addEventListener('click', () => {
    const chosen = SERVICES.filter((s) => selectedIds.has(s.id));
    if (!chosen.length) return;
    const total = chosen.reduce((sum, s) => sum + s.priceMin, 0);
    const hasFrom = chosen.some((s) => s.isFrom);
    const lines = [
      'Барбершоп «Будь проще» — выбранные услуги:',
      ...chosen.map((s) => `— ${s.name}: ${s.priceLabel}`),
      `Ориентир: ${hasFrom ? 'от ' : ''}${formatPrice(total)}`,
      'Онлайн-запись: https://n623628.yclients.ru/'
    ];
    copyText(lines.join('\n'), 'Список услуг скопирован');
  });

  document.querySelectorAll('.chip[data-filter]').forEach((chip) => {
    chip.addEventListener('click', () => {
      activeFilter = chip.getAttribute('data-filter') || 'all';
      document.querySelectorAll('.chip[data-filter]').forEach((c) => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-selected', String(active));
      });
      renderServices();
    });
  });

  searchInput?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderServices();
  });

  resetFilterBtn?.addEventListener('click', () => {
    activeFilter = 'all';
    searchQuery = '';
    if (searchInput) searchInput.value = '';
    document.querySelectorAll('.chip[data-filter]').forEach((c) => {
      const active = c.getAttribute('data-filter') === 'all';
      c.classList.toggle('is-active', active);
      c.setAttribute('aria-selected', String(active));
    });
    renderServices();
  });

  renderServices();
  renderSheet();

  // Reviews Switcher
  let activeReview = 0;
  const reviewTabsEl = document.getElementById('reviewTabs');
  const reviewTopicEl = document.getElementById('reviewTopic');
  const reviewCounterEl = document.getElementById('reviewCounter');
  const reviewTextEl = document.getElementById('reviewText');
  const reviewPrevBtn = document.getElementById('reviewPrev');
  const reviewNextBtn = document.getElementById('reviewNext');

  function renderReviewTabs() {
    if (!reviewTabsEl) return;
    reviewTabsEl.innerHTML = REVIEWS.map((rev, idx) => {
      const active = idx === activeReview;
      const num = String(idx + 1).padStart(2, '0');
      return `
        <button class="review-tab${active ? ' is-active' : ''}" type="button" role="tab" aria-selected="${active}" data-review-idx="${idx}">
          <span>
            <span class="review-tab__index tabular">${num}</span>
            <span class="review-tab__title">${escapeHtml(rev.topic)}</span>
          </span>
          <svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M6.75 4.5L11.25 9l-4.5 4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
      `;
    }).join('');
  }

  function showReview(idx, animate = true) {
    activeReview = (idx + REVIEWS.length) % REVIEWS.length;
    const rev = REVIEWS[activeReview];
    renderReviewTabs();
    const updateContent = () => {
      if (reviewTopicEl) reviewTopicEl.textContent = rev.topic;
      if (reviewCounterEl) reviewCounterEl.textContent = `${String(activeReview + 1).padStart(2, '0')} / ${String(REVIEWS.length).padStart(2, '0')}`;
      if (reviewTextEl) reviewTextEl.textContent = rev.text;
      if (reviewTextEl) reviewTextEl.classList.remove('is-switching');
    };
    if (animate && reviewTextEl && !reduceMotion) {
      reviewTextEl.classList.add('is-switching');
      setTimeout(updateContent, 160);
    } else {
      updateContent();
    }
  }

  reviewTabsEl?.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-review-idx]');
    if (tab) showReview(Number(tab.getAttribute('data-review-idx')), true);
  });

  reviewPrevBtn?.addEventListener('click', () => showReview(activeReview - 1, true));
  reviewNextBtn?.addEventListener('click', () => showReview(activeReview + 1, true));

  showReview(0, false);
})();
