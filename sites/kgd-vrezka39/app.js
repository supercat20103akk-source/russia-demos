(() => {
  'use strict';

  const PHONE_DISPLAY = '+7 911 499-74-99';
  const WHATSAPP_BASE = 'https://wa.me/79114997499';

  const CATEGORY_LABELS = {
    complex: 'Комплекс',
    mortise: 'Врезка',
    carpentry: 'Полотно и коробка',
    other: 'Дополнительно'
  };

  // Exact services from businesses-50.json (kgd-vrezka39)
  const SERVICES = [
    { id: 's1', category: 'complex', name: 'Общий комплекс "Бабочка"', price: 1300, priceLabel: '1 300 ₽' },
    { id: 's2', category: 'complex', name: 'Общий комплекс "Карта"', price: 1400, priceLabel: '1 400 ₽' },
    { id: 's3', category: 'other', name: 'Реставрация двери', price: null, priceLabel: 'Уточняйте по телефону' },
    { id: 's4', category: 'complex', name: 'Расширенный комплекс "3 петли"', price: 1150, priceLabel: '1 150 ₽' },
    { id: 's5', category: 'mortise', name: 'Врезка замка без ответной планки', price: 450, priceLabel: '450 ₽' },
    { id: 's6', category: 'mortise', name: 'Врезка одной петли', price: 150, priceLabel: '150 ₽' },
    { id: 's7', category: 'mortise', name: 'Врезка ответной планки', price: 150, priceLabel: '150 ₽' },
    { id: 's8', category: 'carpentry', name: 'Запил коробки без стягивания', price: 300, priceLabel: '300 ₽' },
    { id: 's9', category: 'mortise', name: 'Врезка вентиляционных втулок (прямоугольные)', price: 450, priceLabel: '450 ₽' },
    { id: 's10', category: 'mortise', name: 'Врезка вентиляционных втулок (круглые)', price: 300, priceLabel: '300 ₽' },
    { id: 's11', category: 'carpentry', name: 'Подрез полотна', price: 300, priceLabel: '300 ₽' },
    { id: 's12', category: 'other', name: 'Срочность заказа', price: 500, priceLabel: '500 ₽' },
    { id: 's13', category: 'carpentry', name: 'Установка порога', price: 350, priceLabel: '350 ₽' }
  ];

  const state = {
    filter: 'all',
    cart: new Map()
  };

  const els = {
    scrollProgress: document.getElementById('scroll-progress'),
    hero: document.getElementById('hero'),
    heroCursorGlow: document.getElementById('hero-cursor-glow'),
    servicesList: document.getElementById('services-list'),
    filterBtns: Array.from(document.querySelectorAll('.filter-btn')),
    estimateItems: document.getElementById('estimate-items'),
    estimateTotal: document.getElementById('estimate-total'),
    estimateNote: document.getElementById('estimate-note'),
    estimateClear: document.getElementById('estimate-clear'),
    headerEstimateCount: document.getElementById('header-estimate-count'),
    copyEstimateBtn: document.getElementById('copy-estimate-btn'),
    whatsappEstimateLink: document.getElementById('whatsapp-estimate-link'),
    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toast-message'),
    navLinks: Array.from(document.querySelectorAll('.nav-link'))
  };

  let toastTimer = null;

  function formatRub(amount) {
    return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₽`;
  }

  function showToast(message) {
    if (!els.toast || !els.toastMessage) return;
    els.toastMessage.textContent = message;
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
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(successMsg);
    } catch {
      showToast('Не удалось скопировать');
    }
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderServices() {
    if (!els.servicesList) return;
    const filtered = state.filter === 'all'
      ? SERVICES
      : SERVICES.filter((item) => item.category === state.filter);

    els.servicesList.innerHTML = filtered.map((item) => {
      const qty = state.cart.get(item.id) || 0;
      const isSelected = qty > 0;
      const priceClass = item.price === null ? 'service-row__price service-row__price--ask' : 'service-row__price tabular';

      const controlHtml = isSelected
        ? `
          <div class="qty-control" aria-label="Количество">
            <button type="button" class="qty-btn" data-action="dec" data-id="${item.id}" aria-label="Уменьшить">−</button>
            <span class="qty-value tabular">${qty}</span>
            <button type="button" class="qty-btn" data-action="inc" data-id="${item.id}" aria-label="Увеличить">+</button>
          </div>
        `
        : `<button type="button" class="add-btn" data-action="inc" data-id="${item.id}">+ В смету</button>`;

      return `
        <article class="service-row${isSelected ? ' is-selected' : ''}">
          <div class="service-row__info">
            <span class="service-row__cat">${CATEGORY_LABELS[item.category]}</span>
            <h3 class="service-row__name">${escapeHtml(item.name)}</h3>
          </div>
          <div class="${priceClass}">${escapeHtml(item.priceLabel)}</div>
          ${controlHtml}
        </article>
      `;
    }).join('');
  }

  function buildSummaryText() {
    const entries = [];
    let total = 0;
    let hasAsk = false;

    SERVICES.forEach((item) => {
      const qty = state.cart.get(item.id) || 0;
      if (!qty) return;
      if (item.price === null) {
        hasAsk = true;
        entries.push(`- ${item.name} × ${qty} — Уточняйте по телефону`);
      } else {
        const sum = item.price * qty;
        total += sum;
        entries.push(`- ${item.name} × ${qty} — ${formatRub(sum)}`);
      }
    });

    if (!entries.length) {
      return `Здравствуйте! Подскажите, пожалуйста, по врезке дверной фурнитуры (Vrezka39).`;
    }

    const lines = [
      'Здравствуйте! Предварительный расчёт по прайсу Vrezka39:',
      ...entries,
      `Итого по фиксированным ценам: ${formatRub(total)}`
    ];
    if (hasAsk) {
      lines.push('+ позиции со стоимостью по согласованию.');
    }
    return lines.join('\n');
  }

  function renderEstimate() {
    let total = 0;
    let count = 0;
    let hasAsk = false;
    const rows = [];

    SERVICES.forEach((item) => {
      const qty = state.cart.get(item.id) || 0;
      if (!qty) return;
      count += qty;
      if (item.price === null) {
        hasAsk = true;
        rows.push(`
          <div class="estimate-item">
            <div>
              <span class="estimate-item__name">${escapeHtml(item.name)}</span>
              <span class="estimate-item__meta tabular">${qty} шт.</span>
            </div>
            <span class="estimate-item__sum">По телефону</span>
          </div>
        `);
      } else {
        const sum = item.price * qty;
        total += sum;
        rows.push(`
          <div class="estimate-item">
            <div>
              <span class="estimate-item__name">${escapeHtml(item.name)}</span>
              <span class="estimate-item__meta tabular">${qty} × ${escapeHtml(item.priceLabel)}</span>
            </div>
            <span class="estimate-item__sum tabular">${formatRub(sum)}</span>
          </div>
        `);
      }
    });

    if (els.headerEstimateCount) {
      els.headerEstimateCount.textContent = String(count);
    }

    if (els.estimateItems) {
      els.estimateItems.innerHTML = rows.length
        ? rows.join('')
        : '<p class="estimate-empty">Выберите услуги из списка слева, чтобы собрать расчёт и скопировать его для звонка или сообщения.</p>';
    }

    if (els.estimateTotal) {
      els.estimateTotal.textContent = formatRub(total);
    }

    if (els.estimateNote) {
      els.estimateNote.hidden = !hasAsk;
    }

    if (els.estimateClear) {
      els.estimateClear.hidden = rows.length === 0;
    }

    if (els.whatsappEstimateLink) {
      const msg = encodeURIComponent(buildSummaryText());
      els.whatsappEstimateLink.href = `${WHATSAPP_BASE}?text=${msg}`;
    }
  }

  function updateQty(id, delta) {
    const current = state.cart.get(id) || 0;
    const next = Math.max(0, current + delta);
    if (next === 0) {
      state.cart.delete(id);
    } else {
      state.cart.set(id, next);
    }
    renderServices();
    renderEstimate();
  }

  // Events
  if (els.servicesList) {
    els.servicesList.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-action]');
      if (!btn) return;
      const id = btn.dataset.id;
      const action = btn.dataset.action;
      if (action === 'inc') updateQty(id, 1);
      if (action === 'dec') updateQty(id, -1);
    });
  }

  els.filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filter = btn.dataset.filter || 'all';
      els.filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderServices();
    });
  });

  if (els.estimateClear) {
    els.estimateClear.addEventListener('click', () => {
      state.cart.clear();
      renderServices();
      renderEstimate();
      showToast('Смета очищена');
    });
  }

  if (els.copyEstimateBtn) {
    els.copyEstimateBtn.addEventListener('click', () => {
      if (state.cart.size === 0) {
        copyText(PHONE_DISPLAY, 'Телефон скопирован');
        return;
      }
      copyText(buildSummaryText(), 'Расчёт скопирован');
    });
  }

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.getAttribute('data-copy');
      const label = btn.getAttribute('data-copy-label') || 'Скопировано';
      if (value) copyText(value, label);
    });
  });

  // Scroll progress bar + active nav link
  const sections = ['praise', 'services', 'reviews', 'contacts']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function updateOnScroll() {
    if (els.scrollProgress) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      els.scrollProgress.style.transform = `scaleX(${progress})`;
    }

    if (els.navLinks.length && sections.length) {
      const marker = window.scrollY + 140;
      let currentId = '';
      sections.forEach((sec) => {
        if (sec.offsetTop <= marker) {
          currentId = sec.id;
        }
      });
      els.navLinks.forEach((link) => {
        const href = link.getAttribute('href');
        link.classList.toggle('is-active', href === `#${currentId}`);
      });
    }
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        updateOnScroll();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  // Soft cursor-following glow in hero (desktop fine pointer only)
  if (els.hero && els.heroCursorGlow && window.matchMedia('(pointer: fine)').matches) {
    els.hero.addEventListener('pointermove', (event) => {
      const rect = els.hero.getBoundingClientRect();
      const x = event.clientX - rect.left - 210;
      const y = event.clientY - rect.top - 210;
      els.heroCursorGlow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      els.heroCursorGlow.style.opacity = '1';
    }, { passive: true });

    els.hero.addEventListener('pointerleave', () => {
      els.heroCursorGlow.style.opacity = '0';
    }, { passive: true });
  }

  // IntersectionObserver scroll-reveal with stagger & fallback
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = Number(el.dataset.delay || 0);
        if (delay > 0) {
          el.style.transitionDelay = `${delay}ms`;
        }
        el.classList.add('is-visible');
        obs.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });

    revealItems.forEach((el) => observer.observe(el));
  }

  // Initial render
  renderServices();
  renderEstimate();
  updateOnScroll();
})();
